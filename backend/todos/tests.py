from django.test import TestCase
from rest_framework.test import APIClient
from django.contrib.auth.models import User
from .models import Todo


class TodoUpdateEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='todo-owner', password='test-password')
        self.client.force_authenticate(user=self.user)
        self.todo = Todo.objects.create(title='Original task', user=self.user)

    def test_patch_updates_todo_title(self):
        response = self.client.patch(
            f'/api/todos/{self.todo.pk}/',
            {'title': 'Updated task'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.todo.refresh_from_db()
        self.assertEqual(self.todo.title, 'Updated task')


class UserRegistrationEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_post_creates_user_and_returns_no_password(self):
        response = self.client.post(
            '/api/users/',
            {
                'first_name': 'Taylor',
                'username': 'taylor',
                'email': 'taylor@example.com',
                'password': 'valid-test-password-123',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertNotIn('password', response.data)
        user = User.objects.get(username='taylor')
        self.assertEqual(user.first_name, 'Taylor')
        self.assertTrue(user.check_password('valid-test-password-123'))
