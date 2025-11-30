"""
序列化器模块
定义API数据的序列化和反序列化规则
"""
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.conf import settings
from .models import (
    User, AthleteParams, ExperimentConfig, Task, 
    SampledData, Snapshot, Assignment, Submission
)


class UserSerializer(serializers.ModelSerializer):
    """用户序列化器"""
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'password2', 'email', 'role', 'class_name', 'first_name', 'last_name')
        extra_kwargs = {
            'first_name': {'required': False},
            'last_name': {'required': False},
            'email': {'required': False},
        }
    
    def validate(self, attrs):
        # 只在创建用户或更新密码时验证密码
        if 'password' in attrs or 'password2' in attrs:
            if attrs.get('password') != attrs.get('password2'):
                raise serializers.ValidationError({"password": "两次密码不一致"})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        
        # 自动创建运动员参数（使用默认值）
        AthleteParams.objects.create(user=user)
        
        return user


class AthleteParamsSerializer(serializers.ModelSerializer):
    """运动员参数序列化器"""
    
    class Meta:
        model = AthleteParams
        fields = ('id', 'VO2max', 'vVO2max', 'PCr_pool', 'Lac_thresh', 'Lac_tol', 'updated_at')
        read_only_fields = ('id', 'updated_at')
    
    def validate(self, attrs):
        """验证参数范围"""
        param_ranges = settings.SYSTEM_DEFAULTS['PARAM_RANGES']
        
        for param, value in attrs.items():
            if param in param_ranges:
                min_val, max_val = param_ranges[param]
                if not (min_val <= value <= max_val):
                    raise serializers.ValidationError({
                        param: f"参数超出范围 [{min_val}, {max_val}]"
                    })
        
        return attrs


class ExperimentConfigSerializer(serializers.ModelSerializer):
    """实验配置序列化器"""
    
    class Meta:
        model = ExperimentConfig
        fields = ('id', 'project_type', 'subtype', 'params', 'created_at')
        read_only_fields = ('id', 'created_at')
    
    def validate(self, attrs):
        """验证实验配置"""
        project_type = attrs.get('project_type')
        subtype = attrs.get('subtype')
        
        if project_type == 'race':
            # 验证比赛项目
            valid_subtypes = ['100m', '200m', '400m', '800m', '1500m', 'marathon']
            if subtype not in valid_subtypes:
                raise serializers.ValidationError({
                    'subtype': f"无效的比赛项目，有效值: {valid_subtypes}"
                })
        
        elif project_type == 'training':
            # 验证训练类型
            valid_subtypes = ['E', 'M', 'T', 'I', 'R']
            if subtype not in valid_subtypes:
                raise serializers.ValidationError({
                    'subtype': f"无效的训练类型，有效值: {valid_subtypes}"
                })
        
        else:
            raise serializers.ValidationError({
                'project_type': "无效的项目类型，有效值: ['race', 'training']"
            })
        
        return attrs


class TaskSerializer(serializers.ModelSerializer):
    """任务序列化器"""
    experiment_config = ExperimentConfigSerializer(read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Task
        fields = (
            'id', 'task_id', 'status', 'status_display', 
            'experiment_config', 'error_message',
            'created_at', 'started_at', 'completed_at'
        )
        read_only_fields = fields


class SampledDataSerializer(serializers.ModelSerializer):
    """降采样数据序列化器"""
    
    class Meta:
        model = SampledData
        fields = (
            'id', 'task', 'sampling_rate',
            'time', 'P_PCr', 'P_Gly', 'P_CHO', 'P_Fat',
            'Level_PCr', 'Level_Lac', 'VO2', 'Gap',
            'ATP_net_rate', 'ATP_cumulative',
            'ATP_pool', 'ATP_net_change', 'created_at'
        )
        read_only_fields = fields


class SnapshotSerializer(serializers.ModelSerializer):
    """快照序列化器"""
    student_name = serializers.CharField(source='student.username', read_only=True)
    
    class Meta:
        model = Snapshot
        fields = (
            'id', 'task', 'student', 'student_name',
            'snapshot_time', 'current_time',
            'Level_PCr', 'Level_Lac', 'Gap',
            'energy_ratio', 'remaining'
        )
        read_only_fields = fields


class AssignmentSerializer(serializers.ModelSerializer):
    """作业序列化器"""
    teacher_name = serializers.CharField(source='teacher.username', read_only=True)
    
    class Meta:
        model = Assignment
        fields = (
            'id', 'teacher', 'teacher_name', 'title', 'description',
            'class_name', 'param_constraints', 'project_type',
            'deadline', 'created_at'
        )
        read_only_fields = ('id', 'teacher', 'teacher_name', 'created_at')


class SubmissionSerializer(serializers.ModelSerializer):
    """作业提交序列化器"""
    student_name = serializers.CharField(source='student.username', read_only=True)
    assignment_title = serializers.CharField(source='assignment.title', read_only=True)
    
    class Meta:
        model = Submission
        fields = (
            'id', 'assignment', 'assignment_title',
            'student', 'student_name', 'task', 'report',
            'score', 'feedback', 'submitted_at', 'graded_at'
        )
        read_only_fields = ('id', 'student', 'student_name', 'submitted_at', 'graded_at')


class SimulationRequestSerializer(serializers.Serializer):
    """模拟请求序列化器"""
    athlete_params = AthleteParamsSerializer()
    experiment_config = ExperimentConfigSerializer()
    
    def validate(self, attrs):
        """验证模拟请求"""
        # 这里可以添加额外的跨字段验证
        return attrs