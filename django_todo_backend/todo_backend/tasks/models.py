from django.db import models

class Task(models.Model):
    task_name = models.CharField(max_length=255)
    is_marked = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)

    def __str__(self):
        return self.task_name
