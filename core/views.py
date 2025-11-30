"""
视图模块
实现所有API接口，包含轮询机制、模拟触发、数据获取等
"""
import uuid
import threading
from datetime import datetime
from django.utils import timezone
from django.conf import settings
from django.db import transaction
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import (
    User, AthleteParams, ExperimentConfig, Task,
    TimeSeriesData, SampledData, Snapshot,
    Assignment, Submission
)
from .serializers import (
    UserSerializer, AthleteParamsSerializer,
    ExperimentConfigSerializer, TaskSerializer,
    SampledDataSerializer, SnapshotSerializer,
    AssignmentSerializer, SubmissionSerializer,
    SimulationRequestSerializer
)
from .permissions import IsStudent, IsTeacher, IsOwnerOrTeacher
from .simulation_engine import SimulationEngine


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """
    用户注册接口
    POST /api/auth/register/
    """
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        # 使用serializer的create方法创建用户
        user = serializer.save()
        
        return Response(
            UserSerializer(user).data,
            status=status.HTTP_201_CREATED
        )
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    """
    用户管理视图集
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    
    def get_permissions(self):
        if self.action == 'create':
            # 注册接口公开
            return [AllowAny()]
        return [IsAuthenticated()]
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """获取当前用户信息"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsTeacher])
    def students(self, request):
        """教师获取本班学生列表"""
        if request.user.role == 'admin':
            students = User.objects.filter(role='student')
        else:
            students = User.objects.filter(
                role='student',
                class_name=request.user.class_name
            )
        serializer = self.get_serializer(students, many=True)
        return Response(serializer.data)


class AthleteParamsViewSet(viewsets.ModelViewSet):
    """
    运动员参数视图集
    """
    serializer_class = AthleteParamsSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.role in ['teacher', 'admin']:
            return AthleteParams.objects.all()
        return AthleteParams.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['get', 'put'])
    def my_params(self, request):
        """获取/更新当前用户的运动员参数"""
        params, created = AthleteParams.objects.get_or_create(user=request.user)
        
        if request.method == 'GET':
            serializer = self.get_serializer(params)
            return Response(serializer.data)
        
        elif request.method == 'PUT':
            serializer = self.get_serializer(params, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def simulate(request):
    """
    模拟触发接口
    POST /api/simulate/
    
    输入：
    {
        "athlete_params": {...},  # 可选，不传则使用用户保存的参数
        "experiment_config": {
            "project_type": "race",
            "subtype": "100m",
            "params": {}
        }
    }
    
    输出：
    {
        "task_id": "uuid",
        "status": 202,
        "message": "计算进行中，请轮询状态"
    }
    """
    # 1. 获取运动员参数
    if 'athlete_params' in request.data:
        athlete_params_data = request.data['athlete_params']
    else:
        # 使用用户保存的参数
        params_obj = AthleteParams.objects.get(user=request.user)
        athlete_params_data = {
            'VO2max': params_obj.VO2max,
            'vVO2max': params_obj.vVO2max,
            'PCr_pool': params_obj.PCr_pool,
            'Lac_thresh': params_obj.Lac_thresh,
            'Lac_tol': params_obj.Lac_tol,
        }
    
    # 2. 验证实验配置
    config_serializer = ExperimentConfigSerializer(data=request.data['experiment_config'])
    config_serializer.is_valid(raise_exception=True)
    
    # 3. 创建实验配置记录
    experiment_config = ExperimentConfig.objects.create(
        user=request.user,
        **config_serializer.validated_data
    )
    
    # 4. 创建任务
    task_id = str(uuid.uuid4())
    task = Task.objects.create(
        task_id=task_id,
        user=request.user,
        experiment_config=experiment_config,
        status=0  # 待执行
    )
    
    # 5. 启动异步计算线程
    thread = threading.Thread(
        target=run_simulation_task,
        args=(task.id, athlete_params_data, config_serializer.validated_data)
    )
    thread.daemon = True
    thread.start()
    
    return Response({
        'task_id': task_id,
        'status': 202,
        'message': '计算进行中，请轮询状态'
    }, status=status.HTTP_202_ACCEPTED)


def run_simulation_task(task_id, athlete_params, experiment_config):
    """
    在后台线程中运行模拟任务
    """
    task = Task.objects.get(id=task_id)
    
    try:
        # 更新任务状态为进行中
        task.status = 1
        task.started_at = timezone.now()
        task.save()
        
        # 创建模拟引擎
        engine = SimulationEngine(athlete_params, experiment_config)
        
        # 运行模拟
        results, termination_reason = engine.run()
        
        # 确定采样率
        duration = results[-1]['time']
        sampling_rate = SimulationEngine.determine_sampling_rate(duration)
        
        # 降采样
        sampled_data = SimulationEngine.downsample(results, sampling_rate)
        
        # 保存降采样数据
        with transaction.atomic():
            sampled_obj = SampledData.objects.create(
                task=task,
                sampling_rate=sampling_rate,
                **sampled_data
            )
            
            # 可选：保存全量数据（如果需要）
            # 注意：对于长时间模拟，这会产生大量数据
            # for point in results:
            #     TimeSeriesData.objects.create(
            #         task=task,
            #         time=point['time'],
            #         P_PCr=point['P_PCr'],
            #         P_Gly=point['P_Gly'],
            #         P_CHO=point['P_CHO'],
            #         P_Fat=point['P_Fat'],
            #         Level_PCr=point['Level_PCr'],
            #         Level_Lac=point['Level_Lac'],
            #         VO2=point['VO2'],
            #         Gap=point['Gap']
            #     )
            
            # 创建最终快照
            last_point = results[-1]
            energy_ratio = SimulationEngine.calculate_energy_ratio(last_point)
            
            Snapshot.objects.create(
                task=task,
                student=task.user,
                current_time=last_point['time'],
                Level_PCr=last_point['Level_PCr'],
                Level_Lac=last_point['Level_Lac'],
                Gap=last_point['Gap'],
                energy_ratio=energy_ratio,
                remaining=0.0  # 已完成
            )
            
            # 更新任务状态为完成
            task.status = 2
            task.completed_at = timezone.now()
            task.error_message = termination_reason
            task.save()
    
    except Exception as e:
        # 任务失败
        task.status = 3
        task.completed_at = timezone.now()
        task.error_message = str(e)
        task.save()


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def task_status(request, task_id):
    """
    任务状态查询接口
    GET /api/task/<task_id>/
    
    输出：
    {
        "task_id": "uuid",
        "status": 1,  # 0=待执行, 1=进行中, 2=完成, 3=失败
        "status_display": "进行中",
        "result_url": "/api/data/<task_id>/",  # 状态2时有效
        "error": "错误信息"  # 状态3时有效
    }
    """
    try:
        task = Task.objects.get(task_id=task_id)
        
        # 权限检查
        if task.user != request.user and request.user.role not in ['teacher', 'admin']:
            return Response(
                {'error': '无权访问此任务'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        response_data = {
            'task_id': task.task_id,
            'status': task.status,
            'status_display': task.get_status_display(),
        }
        
        if task.status == 2:
            # 完成
            response_data['result_url'] = f'/api/data/{task_id}/'
            response_data['message'] = task.error_message  # 终止原因
        elif task.status == 3:
            # 失败
            response_data['error'] = task.error_message
        
        return Response(response_data)
    
    except Task.DoesNotExist:
        return Response(
            {'error': '任务不存在'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_data(request, task_id):
    """
    降采样数据获取接口
    GET /api/data/<task_id>/
    
    输出：结构化数组格式的图表数据
    {
        "chart_a": {
            "time": [...],
            "P_PCr": [...],
            ...
        },
        "chart_b": {
            "time": [...],
            "ATP_net_rate": [...],
            "ATP_cumulative": [...]
        }
    }
    """
    try:
        task = Task.objects.get(task_id=task_id)
        
        # 权限检查
        if task.user != request.user and request.user.role not in ['teacher', 'admin']:
            return Response(
                {'error': '无权访问此数据'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # 检查任务状态
        if task.status != 2:
            return Response(
                {'error': '任务未完成，无法获取数据'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # 获取降采样数据
        sampled_data = SampledData.objects.get(task=task)
        chart_data = sampled_data.get_chart_data()
        
        return Response(chart_data)
    
    except Task.DoesNotExist:
        return Response(
            {'error': '任务不存在'},
            status=status.HTTP_404_NOT_FOUND
        )
    except SampledData.DoesNotExist:
        return Response(
            {'error': '数据不存在'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsTeacher])
def get_snapshot(request, student_id):
    """
    教师快照轮询接口
    GET /api/snapshots/<student_id>/
    
    输出：学生最新快照
    {
        "snapshot_time": "...",
        "current_time": ...,
        "Level_PCr": ...,
        "Level_Lac": ...,
        "Gap": ...,
        "energy_ratio": {...},
        "remaining": ...
    }
    或
    {
        "status": "未开始"
    }
    """
    try:
        student = User.objects.get(id=student_id, role='student')
        
        # 权限检查：教师只能查看本班学生
        if request.user.role == 'teacher' and student.class_name != request.user.class_name:
            return Response(
                {'error': '无权访问此学生数据'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # 获取最新快照
        snapshot = Snapshot.objects.filter(student=student).order_by('-snapshot_time').first()
        
        if not snapshot:
            return Response({'status': '未开始'})
        
        serializer = SnapshotSerializer(snapshot)
        return Response(serializer.data)
    
    except User.DoesNotExist:
        return Response(
            {'error': '学生不存在'},
            status=status.HTTP_404_NOT_FOUND
        )


class TaskViewSet(viewsets.ReadOnlyModelViewSet):
    """
    任务视图集（只读）
    """
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.role in ['teacher', 'admin']:
            # 教师可以查看本班学生的任务
            if self.request.user.role == 'admin':
                return Task.objects.all()
            return Task.objects.filter(user__class_name=self.request.user.class_name)
        return Task.objects.filter(user=self.request.user)


class AssignmentViewSet(viewsets.ModelViewSet):
    """
    作业视图集（教师端）
    """
    serializer_class = AssignmentSerializer
    permission_classes = [IsTeacher]
    
    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Assignment.objects.all()
        return Assignment.objects.filter(teacher=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)


class SubmissionViewSet(viewsets.ModelViewSet):
    """
    作业提交视图集
    """
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.role in ['teacher', 'admin']:
            # 教师查看本班学生的提交
            if self.request.user.role == 'admin':
                return Submission.objects.all()
            return Submission.objects.filter(
                student__class_name=self.request.user.class_name
            )
        return Submission.objects.filter(student=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(student=self.request.user)
    
    @action(detail=True, methods=['post'], permission_classes=[IsTeacher])
    def grade(self, request, pk=None):
        """教师批改作业"""
        submission = self.get_object()
        
        score = request.data.get('score')
        feedback = request.data.get('feedback')
        
        if score is not None:
            submission.score = score
        if feedback is not None:
            submission.feedback = feedback
        
        submission.graded_at = timezone.now()
        submission.save()
        
        serializer = self.get_serializer(submission)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsTeacher])
def statistics(request):
    """
    统计分析接口（教师端）
    GET /api/statistics/?class_name=xxx&project_type=xxx
    
    返回班级/项目的统计数据
    """
    class_name = request.query_params.get('class_name')
    project_type = request.query_params.get('project_type')
    
    # 构建查询
    tasks = Task.objects.filter(status=2)  # 只统计完成的任务
    
    if class_name:
        tasks = tasks.filter(user__class_name=class_name)
    elif request.user.role == 'teacher':
        tasks = tasks.filter(user__class_name=request.user.class_name)
    
    if project_type:
        tasks = tasks.filter(experiment_config__project_type=project_type)
    
    # 统计指标
    stats = {
        'total_tasks': tasks.count(),
        'students': tasks.values('user').distinct().count(),
        'avg_duration': 0,
        'energy_distribution': {
            'PCr': 0,
            'Gly': 0,
            'CHO': 0,
            'Fat': 0,
        }
    }
    
    # 计算平均时长和供能占比
    if tasks.exists():
        total_duration = 0
        energy_totals = {'PCr': 0, 'Gly': 0, 'CHO': 0, 'Fat': 0}
        
        for task in tasks:
            try:
                sampled_data = task.sampled_data
                duration = sampled_data.time[-1] if sampled_data.time else 0
                total_duration += duration
                
                # 计算平均供能占比
                snapshot = task.snapshots.last()
                if snapshot:
                    for key in energy_totals:
                        energy_totals[key] += snapshot.energy_ratio.get(key, 0)
            except:
                pass
        
        count = tasks.count()
        stats['avg_duration'] = total_duration / count if count > 0 else 0
        
        for key in energy_totals:
            stats['energy_distribution'][key] = energy_totals[key] / count if count > 0 else 0
    
    return Response(stats)