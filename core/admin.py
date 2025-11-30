"""
Django Admin管理界面配置
"""
from django.contrib import admin
from .models import (
    User, AthleteParams, ExperimentConfig, Task,
    TimeSeriesData, SampledData, Snapshot,
    Assignment, Submission
)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('username', 'role', 'class_name', 'is_active', 'created_at')
    list_filter = ('role', 'is_active', 'class_name')
    search_fields = ('username', 'email')


@admin.register(AthleteParams)
class AthleteParamsAdmin(admin.ModelAdmin):
    list_display = ('user', 'VO2max', 'vVO2max', 'PCr_pool', 'Lac_thresh', 'Lac_tol', 'updated_at')
    search_fields = ('user__username',)


@admin.register(ExperimentConfig)
class ExperimentConfigAdmin(admin.ModelAdmin):
    list_display = ('user', 'project_type', 'subtype', 'created_at')
    list_filter = ('project_type', 'subtype')
    search_fields = ('user__username',)


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('task_id', 'user', 'status', 'created_at', 'completed_at')
    list_filter = ('status',)
    search_fields = ('task_id', 'user__username')


@admin.register(SampledData)
class SampledDataAdmin(admin.ModelAdmin):
    list_display = ('task', 'sampling_rate', 'created_at')
    list_filter = ('sampling_rate',)


@admin.register(Snapshot)
class SnapshotAdmin(admin.ModelAdmin):
    list_display = ('student', 'task', 'snapshot_time', 'current_time', 'Level_Lac')
    list_filter = ('snapshot_time',)
    search_fields = ('student__username',)


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ('title', 'teacher', 'class_name', 'project_type', 'deadline', 'created_at')
    list_filter = ('project_type', 'class_name')
    search_fields = ('title', 'teacher__username')


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ('student', 'assignment', 'score', 'submitted_at', 'graded_at')
    list_filter = ('score', 'submitted_at')
    search_fields = ('student__username', 'assignment__title')