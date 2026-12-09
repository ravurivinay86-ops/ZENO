from core.models import ResearchTask, ResearchStatus

class ZENOCore:
    def __init__(self):
        self.name = "ZENO"
        self.version = "7.0"
        self.active_tasks = {}

    def system_info(self):
        return {
            "name": self.name,
            "version": self.version,
            "role": "Experimental Discovery Intelligence"
        }

    def create_research_task(self, question):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        task = ResearchTask(question=question.strip())
        self.active_tasks[task.task_id] = task
        return task

    def update_status(self, task_id, status):
        task = self.active_tasks.get(task_id)

        if task is None:
            raise ValueError("Research task not found.")

        if not isinstance(status, ResearchStatus):
            raise ValueError("Invalid research status.")

        task.status = status
        return task

    def get_task(self, task_id):
        return self.active_tasks.get(task_id)

    def list_tasks(self):
        return [task.to_dict() for task in self.active_tasks.values()]
