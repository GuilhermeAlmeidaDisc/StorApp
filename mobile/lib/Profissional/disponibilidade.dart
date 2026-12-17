
import 'package:flutter/material.dart';
import '../core/cores.dart';

class DisponibilidadeProfissional extends StatefulWidget {
  const DisponibilidadeProfissional({super.key});

  @override
  State<DisponibilidadeProfissional> createState() =>
      _DisponibilidadeProfissionalState();
}

class _DisponibilidadeProfissionalState
    extends State<DisponibilidadeProfissional> {
  final dias = [
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
    'Domingo',
  ];

  final selecionados = List<bool>.filled(7, true);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Disponibilidade'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Quais dias você trabalha?',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          ...List.generate(
            dias.length,
            (index) => Card(
              child: SwitchListTile(
                title: Text(dias[index]),
                value: selecionados[index],
                activeThumbColor: AppColors.laranja,
                onChanged: (valor) {
                  setState(() => selecionados[index] = valor);
                },
              ),
            ),
          ),
          const SizedBox(height: 15),
          const Text('Horário de atendimento',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 10),
          const ListTile(
            leading: Icon(Icons.access_time, color: AppColors.azul),
            title: Text('Início'),
            subtitle: Text('08:00'),
          ),
          const ListTile(
            leading: Icon(Icons.access_time, color: AppColors.azul),
            title: Text('Término'),
            subtitle: Text('18:00'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Disponibilidade salva (demonstração)!')),
              );
            },
            child: const Text('Salvar disponibilidade'),
          ),
        ],
      ),
    );
  }
}
