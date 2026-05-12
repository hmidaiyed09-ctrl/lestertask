import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:flutter_feather_icons/flutter_feather_icons.dart';
import '../widgets/briefing_card.dart';
import '../widgets/day_selector.dart';
import '../widgets/task_item.dart';
import '../models/task.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final List<Task> tasks = [
    Task(
      id: '1',
      title: 'Design Review with Team',
      description: 'Project Alpha',
      startTime: '10:00 AM',
      priority: 'High',
    ),
    Task(
      id: '2',
      title: 'Client Call - Johnson Corp.',
      description: 'Sales',
      startTime: '11:30 AM',
      priority: 'Medium',
    ),
    Task(
      id: '3',
      title: 'Write Weekly Report',
      description: 'Internal',
      startTime: '2:00 PM',
      priority: 'Low',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF09090B), // Deep dark background
      body: SafeArea(
        child: Column(
          children: [
            // Header
            Padding(
              padding: const EdgeInsets.all(20.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Good Morning',
                    style: GoogleFonts.inter(
                      color: Colors.white,
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const CircleAvatar(
                    radius: 20,
                    backgroundImage: NetworkImage(
                      'https://i.pravatar.cc/150?img=11',
                    ), // Placeholder
                    backgroundColor: Colors.grey,
                  ),
                ],
              ),
            ),

            Expanded(
              child: ListView(
                children: [
                  const BriefingCard(),
                  const SizedBox(height: 10),
                  const DaySelector(),
                  const SizedBox(height: 20),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      'Up Next',
                      style: GoogleFonts.inter(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  ...tasks.map((task) => TaskItem(task: task)),
                  const SizedBox(height: 80), // Space for FAB
                ],
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: Container(
        height: 64,
        width: 64,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: const LinearGradient(
            colors: [Color(0xFF2E94FF), Color(0xFF8B5CF6)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF2E94FF).withValues(alpha: 0.4),
              blurRadius: 15,
              offset: const Offset(0, 5),
            ),
          ],
        ),
        child: FloatingActionButton(
          onPressed: () {},
          backgroundColor: Colors.transparent,
          elevation: 0,
          child: const Icon(FeatherIcons.plus, color: Colors.white, size: 30),
        ),
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
      bottomNavigationBar: BottomAppBar(
        color: const Color(0xFF1A1A1A).withValues(alpha: 0.9),
        shape: const CircularNotchedRectangle(),
        notchMargin: 8,
        child: SizedBox(
          height: 60,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              IconButton(
                icon: const Icon(FeatherIcons.home, color: Color(0xFF2E94FF)),
                onPressed: () {},
              ),
              IconButton(
                icon: const Icon(FeatherIcons.checkSquare, color: Colors.grey),
                onPressed: () {},
              ),
              const SizedBox(width: 40), // Space for FAB
              IconButton(
                icon: const Icon(FeatherIcons.calendar, color: Colors.grey),
                onPressed: () {},
              ),
              IconButton(
                icon: const Icon(FeatherIcons.folder, color: Colors.grey),
                onPressed: () {},
              ),
            ],
          ),
        ),
      ),
    );
  }
}
