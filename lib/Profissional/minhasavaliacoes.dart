
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MinhasAvaliacoesProfissional extends StatelessWidget {
  const MinhasAvaliacoesProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final avaliacoes = [
      ['Maria Oliveira', 'Excelente profissional! Recomendo.', '5.0'],
      ['Carlos Santos', 'Serviço muito bem feito.', '4.0'],
      ['Ana Costa', 'Pontual e muito atencioso.', '5.0'],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Minhas avaliações'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  const Text('Sua avaliação média'),
                  const SizedBox(height: 8),
                  const Text(
                    '4.9',
                    style: TextStyle(
                      fontSize: 42,
                      fontWeight: FontWeight.bold,
                      color: AppColors.azul,
                    ),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(
                      5,
                      (index) => const Icon(
                        Icons.star,
                        color: AppColors.laranja,
                      ),
                    ),
                  ),
                  const Text('28 avaliações recebidas'),
                ],
              ),
            ),
          ),
          const SizedBox(height: 15),
          ...avaliacoes.map(
            (item) => Card(
              child: ListTile(
                leading: const CircleAvatar(
                  child: Icon(Icons.person),
                ),
                title: Text(item[0]),
                subtitle: Text(item[1]),
                trailing: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.star, color: AppColors.laranja),
                    Text(item[2]),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
