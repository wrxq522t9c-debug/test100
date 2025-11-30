#!/usr/bin/env python3
"""
API端点测试脚本
测试所有关键API端点是否正常工作
"""
import requests
import json

BASE_URL = 'http://localhost:8000/api'

def test_login():
    """测试登录"""
    print("\n=== 测试登录 ===")
    response = requests.post(f'{BASE_URL}/auth/login/', json={
        'username': 'admin',
        'password': 'admin123'
    })
    print(f"状态码: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ 登录成功")
        print(f"Access Token: {data['access'][:50]}...")
        return data['access']
    else:
        print(f"✗ 登录失败: {response.text}")
        return None

def test_get_user_info(token):
    """测试获取用户信息"""
    print("\n=== 测试获取用户信息 ===")
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get(f'{BASE_URL}/users/me/', headers=headers)
    print(f"状态码: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ 用户信息: {data['username']} ({data['role']})")
        return data
    else:
        print(f"✗ 获取失败: {response.text}")
        return None

def test_register():
    """测试注册"""
    print("\n=== 测试注册新用户 ===")
    response = requests.post(f'{BASE_URL}/auth/register/', json={
        'username': 'test_student',
        'password': 'test123',
        'password2': 'test123',
        'role': 'student',
        'email': 'test@example.com'
    })
    print(f"状态码: {response.status_code}")
    if response.status_code == 201:
        print(f"✓ 注册成功")
        return True
    elif response.status_code == 400:
        print(f"⚠ 用户可能已存在: {response.json()}")
        return False
    else:
        print(f"✗ 注册失败: {response.text}")
        return False

def test_athlete_params(token):
    """测试运动员参数"""
    print("\n=== 测试运动员参数 ===")
    headers = {'Authorization': f'Bearer {token}'}
    
    # 获取参数
    response = requests.get(f'{BASE_URL}/athlete-params/my_params/', headers=headers)
    print(f"GET 状态码: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ 当前参数: VO2max={data['VO2max']}, vVO2max={data['vVO2max']}")
    else:
        print(f"⚠ 获取参数: {response.text}")
    
    # 更新参数
    response = requests.put(f'{BASE_URL}/athlete-params/my_params/', 
                           headers=headers,
                           json={'VO2max': 70.0})
    print(f"PUT 状态码: {response.status_code}")
    if response.status_code == 200:
        print(f"✓ 参数更新成功")
    else:
        print(f"✗ 参数更新失败: {response.text}")

def test_simulate(token):
    """测试模拟"""
    print("\n=== 测试模拟实验 ===")
    headers = {'Authorization': f'Bearer {token}'}
    
    response = requests.post(f'{BASE_URL}/simulate/', 
                            headers=headers,
                            json={
                                'experiment_config': {
                                    'project_type': 'race',
                                    'subtype': '100m',
                                    'params': {}
                                }
                            })
    print(f"状态码: {response.status_code}")
    if response.status_code == 202:
        data = response.json()
        print(f"✓ 模拟已启动")
        print(f"Task ID: {data['task_id']}")
        return data['task_id']
    else:
        print(f"✗ 模拟失败: {response.text}")
        return None

def test_task_status(token, task_id):
    """测试任务状态"""
    print("\n=== 测试任务状态查询 ===")
    headers = {'Authorization': f'Bearer {token}'}
    
    response = requests.get(f'{BASE_URL}/task/{task_id}/', headers=headers)
    print(f"状态码: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ 任务状态: {data['status_display']} (status={data['status']})")
        return data
    else:
        print(f"✗ 查询失败: {response.text}")
        return None

def test_get_data(token, task_id):
    """测试获取数据"""
    print("\n=== 测试获取模拟数据 ===")
    headers = {'Authorization': f'Bearer {token}'}
    
    response = requests.get(f'{BASE_URL}/data/{task_id}/', headers=headers)
    print(f"状态码: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ 数据获取成功")
        print(f"采样率: {data.get('sampling_rate')}")
        print(f"数据点数: {len(data.get('chart_a', {}).get('time', []))}")
        return data
    else:
        print(f"⚠ 数据获取: {response.text}")
        return None

def main():
    print("=" * 60)
    print("API端点测试")
    print("=" * 60)
    
    # 1. 测试登录
    token = test_login()
    if not token:
        print("\n✗ 登录失败，无法继续测试")
        return
    
    # 2. 测试获取用户信息
    user = test_get_user_info(token)
    
    # 3. 测试注册（可选）
    test_register()
    
    # 4. 测试运动员参数
    test_athlete_params(token)
    
    # 5. 测试模拟
    task_id = test_simulate(token)
    if task_id:
        # 6. 测试任务状态
        import time
        print("\n等待5秒后查询任务状态...")
        time.sleep(5)
        task_status = test_task_status(token, task_id)
        
        # 7. 如果完成，测试获取数据
        if task_status and task_status['status'] == 2:
            test_get_data(token, task_id)
        else:
            print("\n⚠ 任务尚未完成，跳过数据获取测试")
    
    print("\n" + "=" * 60)
    print("测试完成")
    print("=" * 60)

if __name__ == '__main__':
    main()