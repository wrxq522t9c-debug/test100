"""
URL路由配置
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    UserViewSet, AthleteParamsViewSet, TaskViewSet,
    AssignmentViewSet, SubmissionViewSet,
    register, simulate, task_status, get_data, get_snapshot, statistics
)

# 创建路由器
router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'athlete-params', AthleteParamsViewSet, basename='athlete-params')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'assignments', AssignmentViewSet, basename='assignment')
router.register(r'submissions', SubmissionViewSet, basename='submission')

urlpatterns = [
    # JWT认证
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register/', register, name='register'),
    
    # 模拟相关接口
    path('simulate/', simulate, name='simulate'),
    path('task/<str:task_id>/', task_status, name='task_status'),
    path('data/<str:task_id>/', get_data, name='get_data'),
    
    # 教师端接口
    path('snapshots/<int:student_id>/', get_snapshot, name='get_snapshot'),
    path('statistics/', statistics, name='statistics'),
    
    # 路由器注册的接口
    path('', include(router.urls)),
]