"""
数据模型模块
包含用户、运动员参数、实验配置、任务、时序数据、降采样数据、快照等所有表结构
"""
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings
import json


class User(AbstractUser):
    """
    用户表（扩展Django默认用户模型）
    角色：学生/教师/管理员
    """
    ROLE_CHOICES = [
        ('student', '学生'),
        ('teacher', '教师'),
        ('admin', '管理员'),
    ]
    
    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='student',
        verbose_name='角色'
    )
    class_name = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name='班级'
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='账号状态'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='创建时间'
    )
    
    class Meta:
        db_table = 'users'
        verbose_name = '用户'
        verbose_name_plural = '用户'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class AthleteParams(models.Model):
    """
    运动员参数表
    存储每个用户的运动员生理参数
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='athlete_params',
        verbose_name='用户'
    )
    VO2max = models.FloatField(
        default=65.0,
        verbose_name='最大摄氧量(ml/kg/min)'
    )
    vVO2max = models.FloatField(
        default=5.5,
        verbose_name='最大摄氧量速度(m/s)'
    )
    PCr_pool = models.FloatField(
        default=20.0,
        verbose_name='磷酸肌酸库存(mmol/kg)'
    )
    Lac_thresh = models.FloatField(
        default=4.0,
        verbose_name='乳酸阈值(mmol/L)'
    )
    Lac_tol = models.FloatField(
        default=15.0,
        verbose_name='乳酸耐受(mmol/L)'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='更新时间'
    )
    
    class Meta:
        db_table = 'athlete_params'
        verbose_name = '运动员参数'
        verbose_name_plural = '运动员参数'
    
    def __str__(self):
        return f"{self.user.username}的运动员参数"


class ExperimentConfig(models.Model):
    """
    实验配置表
    存储实验的项目类型、子类型和参数配置
    """
    PROJECT_TYPE_CHOICES = [
        ('race', '比赛'),
        ('training', '训练'),
    ]
    
    RACE_SUBTYPE_CHOICES = [
        ('100m', '100米'),
        ('200m', '200米'),
        ('400m', '400米'),
        ('800m', '800米'),
        ('1500m', '1500米'),
        ('marathon', '马拉松'),
    ]
    
    TRAINING_SUBTYPE_CHOICES = [
        ('E', 'E跑(轻松跑)'),
        ('M', 'M跑(马拉松配速)'),
        ('T', 'T跑(乳酸阈值跑)'),
        ('I', 'I跑(间歇跑)'),
        ('R', 'R跑(重复跑)'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='experiment_configs',
        verbose_name='用户'
    )
    project_type = models.CharField(
        max_length=10,
        choices=PROJECT_TYPE_CHOICES,
        verbose_name='项目类型'
    )
    subtype = models.CharField(
        max_length=20,
        verbose_name='子类型'
    )
    params = models.JSONField(
        default=dict,
        verbose_name='参数配置'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='创建时间'
    )
    
    class Meta:
        db_table = 'experiment_configs'
        verbose_name = '实验配置'
        verbose_name_plural = '实验配置'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.get_project_type_display()} - {self.subtype}"


class Task(models.Model):
    """
    任务表
    记录每次模拟任务的状态和结果
    """
    STATUS_CHOICES = [
        (0, '待执行'),
        (1, '进行中'),
        (2, '完成'),
        (3, '失败'),
    ]
    
    task_id = models.CharField(
        max_length=36,
        unique=True,
        verbose_name='任务ID'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='tasks',
        verbose_name='用户'
    )
    experiment_config = models.ForeignKey(
        ExperimentConfig,
        on_delete=models.CASCADE,
        related_name='tasks',
        verbose_name='实验配置'
    )
    status = models.IntegerField(
        choices=STATUS_CHOICES,
        default=0,
        verbose_name='状态'
    )
    error_message = models.TextField(
        blank=True,
        null=True,
        verbose_name='错误信息'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='创建时间'
    )
    started_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name='开始时间'
    )
    completed_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name='完成时间'
    )
    
    class Meta:
        db_table = 'tasks'
        verbose_name = '任务'
        verbose_name_plural = '任务'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Task {self.task_id} - {self.get_status_display()}"


class TimeSeriesData(models.Model):
    """
    全量时序数据表
    存储0.1s步长的完整模拟数据（仅存档用）
    """
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='timeseries_data',
        verbose_name='任务'
    )
    time = models.FloatField(verbose_name='时间(s)')
    P_PCr = models.FloatField(verbose_name='磷酸原功率')
    P_Gly = models.FloatField(verbose_name='糖酵解功率')
    P_CHO = models.FloatField(verbose_name='糖有氧功率')
    P_Fat = models.FloatField(verbose_name='脂肪有氧功率')
    Level_PCr = models.FloatField(verbose_name='PCr库存')
    Level_Lac = models.FloatField(verbose_name='血乳酸')
    VO2 = models.FloatField(verbose_name='摄氧量')
    Gap = models.FloatField(verbose_name='供需缺口')
    
    class Meta:
        db_table = 'timeseries_data'
        verbose_name = '全量时序数据'
        verbose_name_plural = '全量时序数据'
        ordering = ['task', 'time']
        indexes = [
            models.Index(fields=['task', 'time']),
        ]
    
    def __str__(self):
        return f"Task {self.task.task_id} - t={self.time}s"


class SampledData(models.Model):
    """
    降采样数据表
    存储按采样率降采样后的数据（结构化数组格式）
    """
    SAMPLING_RATE_CHOICES = [
        (0.1, '0.1秒'),
        (1.0, '1秒'),
        (10.0, '10秒'),
        (30.0, '30秒'),
        (60.0, '60秒'),
    ]
    
    task = models.OneToOneField(
        Task,
        on_delete=models.CASCADE,
        related_name='sampled_data',
        verbose_name='任务'
    )
    sampling_rate = models.FloatField(
        choices=SAMPLING_RATE_CHOICES,
        verbose_name='采样率(秒)'
    )
    # 结构化数组数据（JSON格式存储）
    time = models.JSONField(verbose_name='时间序列')
    P_PCr = models.JSONField(verbose_name='磷酸原功率序列')
    P_Gly = models.JSONField(verbose_name='糖酵解功率序列')
    P_CHO = models.JSONField(verbose_name='糖有氧功率序列')
    P_Fat = models.JSONField(verbose_name='脂肪有氧功率序列')
    Level_PCr = models.JSONField(verbose_name='PCr库存序列')
    Level_Lac = models.JSONField(verbose_name='血乳酸序列')
    VO2 = models.JSONField(verbose_name='摄氧量序列')
    Gap = models.JSONField(verbose_name='供需缺口序列')
    ATP_net_rate = models.JSONField(verbose_name='ATP净消耗率序列')
    ATP_cumulative = models.JSONField(verbose_name='ATP累计变化序列')
    ATP_pool = models.JSONField(default=list, verbose_name='ATP池总量序列')
    ATP_net_change = models.JSONField(default=list, verbose_name='ATP净变化率序列')
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='创建时间'
    )
    
    class Meta:
        db_table = 'sampled_data'
        verbose_name = '降采样数据'
        verbose_name_plural = '降采样数据'
    
    def __str__(self):
        return f"Task {self.task.task_id} - 采样率{self.sampling_rate}s"
    
    def get_chart_data(self):
        """
        返回图表所需的结构化数组数据
        """
        return {
            'chart_a': {
                'time': self.time,
                'P_PCr': self.P_PCr,
                'P_Gly': self.P_Gly,
                'P_CHO': self.P_CHO,
                'P_Fat': self.P_Fat,
                'Level_PCr': self.Level_PCr,
                'Level_Lac': self.Level_Lac,
                'VO2': self.VO2,
                'Gap': self.Gap,
            },
            'chart_b': {
                'time': self.time,
                'ATP_net_rate': self.ATP_net_rate,
                'ATP_cumulative': self.ATP_cumulative,
                'ATP_pool': self.ATP_pool,
                'ATP_net_change': self.ATP_net_change,
            }
        }


class Snapshot(models.Model):
    """
    快照表
    存储学生实验的实时快照（用于教师监控）
    """
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='snapshots',
        verbose_name='任务'
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='snapshots',
        verbose_name='学生'
    )
    snapshot_time = models.DateTimeField(
        auto_now_add=True,
        verbose_name='快照时间'
    )
    current_time = models.FloatField(verbose_name='当前模拟时间(s)')
    Level_PCr = models.FloatField(verbose_name='当前PCr库存')
    Level_Lac = models.FloatField(verbose_name='当前血乳酸')
    Gap = models.FloatField(verbose_name='当前供需缺口')
    energy_ratio = models.JSONField(
        verbose_name='供能占比',
        help_text='{"PCr": 0.3, "Gly": 0.2, "CHO": 0.3, "Fat": 0.2}'
    )
    remaining = models.FloatField(
        verbose_name='剩余时间/距离',
        help_text='根据项目类型，可能是剩余时间(s)或剩余距离(m)'
    )
    
    class Meta:
        db_table = 'snapshots'
        verbose_name = '快照'
        verbose_name_plural = '快照'
        ordering = ['-snapshot_time']
        indexes = [
            models.Index(fields=['student', '-snapshot_time']),
        ]
    
    def __str__(self):
        return f"{self.student.username} - {self.snapshot_time}"


class Assignment(models.Model):
    """
    作业表（教师端功能）
    教师发布的实验作业
    """
    teacher = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='assignments',
        verbose_name='教师'
    )
    title = models.CharField(
        max_length=200,
        verbose_name='作业标题'
    )
    description = models.TextField(
        verbose_name='作业描述'
    )
    class_name = models.CharField(
        max_length=50,
        verbose_name='目标班级'
    )
    param_constraints = models.JSONField(
        default=dict,
        verbose_name='参数约束',
        help_text='指定参数范围'
    )
    project_type = models.CharField(
        max_length=10,
        verbose_name='项目类型'
    )
    deadline = models.DateTimeField(
        verbose_name='截止时间'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='创建时间'
    )
    
    class Meta:
        db_table = 'assignments'
        verbose_name = '作业'
        verbose_name_plural = '作业'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.teacher.username}"


class Submission(models.Model):
    """
    提交表（学生提交作业）
    """
    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name='submissions',
        verbose_name='作业'
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='submissions',
        verbose_name='学生'
    )
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='submissions',
        verbose_name='关联任务'
    )
    report = models.TextField(
        verbose_name='实验报告'
    )
    score = models.IntegerField(
        blank=True,
        null=True,
        verbose_name='分数'
    )
    feedback = models.TextField(
        blank=True,
        null=True,
        verbose_name='教师评语'
    )
    submitted_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='提交时间'
    )
    graded_at = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name='批改时间'
    )
    
    class Meta:
        db_table = 'submissions'
        verbose_name = '作业提交'
        verbose_name_plural = '作业提交'
        ordering = ['-submitted_at']
        unique_together = ['assignment', 'student']
    
    def __str__(self):
        return f"{self.student.username} - {self.assignment.title}"