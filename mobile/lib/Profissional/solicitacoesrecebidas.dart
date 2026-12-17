
import 'package:flutter/material.dart';
import '../core/cores.dart';

class SolicitacoesRecebidasProfissional extends StatelessWidget {
  const SolicitacoesRecebidasProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final solicitacoes = [
      ['Maria Oliveira', 'Limpeza residencial', 'Hoje, 14:00'],
      ['Carlos Santos', 'Instalação de chuveiro', 'Amanhã, 09:00'],
      ['Ana Costa', 'Pintura de quarto', 'Sexta-feira, 10:00'],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Solicitações recebidas'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: solicitacoes.length,
        itemBuilder: (context, index) {
          final item = solicitacoes[index];

          return Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  ListTile(
                    leading: const CircleAvatar(
                      backgroundColor: AppColors.azul,
                      child: Icon(Icons.person, color: Colors.white),
                    ),
                    title: Text(item[0]),
                    subtitle: Text(item[1]),
                  ),
                  Align(
                    alignment: Alignment.centerLeft,
                    child: Text('Data: ${item[2]}'),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () {},
                          child: const Text('Recusar'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.laranja,
                            foregroundColor: Colors.white,
                          ),
                          onPressed: () {},
                          child: const Text('Analisar'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
