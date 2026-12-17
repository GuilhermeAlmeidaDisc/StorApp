
import 'package:flutter/material.dart';
import '../core/cores.dart';

class AgendaProfissional extends StatefulWidget {
  const AgendaProfissional({super.key});

  @override
  State<AgendaProfissional> createState() => _AgendaProfissionalState();
}

class _AgendaProfissionalState extends State<AgendaProfissional> {
  DateTime dataSelecionada = DateTime.now();

  final compromissos = [
    ['09:00', 'Instalação de chuveiro', 'Carlos Santos'],
    ['14:00', 'Limpeza residencial', 'Maria Oliveira'],
    ['16:30', 'Reparo hidráulico', 'Ana Costa'],
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Minha agenda'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          CalendarDatePicker(
            initialDate: dataSelecionada,
            firstDate: DateTime(2025),
            lastDate: DateTime(2030),
            onDateChanged: (data) {
              setState(() => dataSelecionada = data);
            },
          ),
          const Divider(),
          Text(
            'Compromissos de ${dataSelecionada.day.toString().padLeft(2, '0')}/${dataSelecionada.month.toString().padLeft(2, '0')}/${dataSelecionada.year}',
            style: const TextStyle(
                fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          ...compromissos.map(
            (item) => Card(
              child: ListTile(
                leading: const Icon(Icons.access_time, color: AppColors.azul),
                title: Text(item[1]),
                subtitle: Text(item[2]),
                trailing: Text(
                  item[0],
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
