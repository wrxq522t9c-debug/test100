"""
权限控制模块
定义不同角色的权限规则
"""
from rest_framework import permissions


class IsStudent(permissions.BasePermission):
    """
    学生权限：只能访问自己的数据
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'student'


class IsTeacher(permissions.BasePermission):
    """
    教师权限：可以访问学生端所有功能 + 教师端管理功能
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in ['teacher', 'admin']


class IsAdmin(permissions.BasePermission):
    """
    管理员权限：全部功能
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsOwnerOrTeacher(permissions.BasePermission):
    """
    对象级权限：数据所有者或教师可访问
    """
    def has_object_permission(self, request, view, obj):
        # 管理员全权限
        if request.user.role == 'admin':
            return True
        
        # 教师可以访问本班学生数据
        if request.user.role == 'teacher':
            if hasattr(obj, 'user'):
                return obj.user.class_name == request.user.class_name
            elif hasattr(obj, 'student'):
                return obj.student.class_name == request.user.class_name
            return True
        
        # 学生只能访问自己的数据
        if hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'student'):
            return obj.student == request.user
        
        return False