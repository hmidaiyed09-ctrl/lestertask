class Task {
  final String id;
  final String title;
  final String description;
  final String startTime;
  final String priority; // 'high', 'medium', 'low'
  final bool isCompleted;

  Task({
    required this.id,
    required this.title,
    required this.description,
    required this.startTime,
    required this.priority,
    this.isCompleted = false,
  });
}
