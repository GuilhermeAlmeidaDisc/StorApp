
import 'package:flutter/material.dart';
import '../core/cores.dart';

class HistoricoFinanceiroProfissional extends StatelessWidget {
  const HistoricoFinanceiroProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final movimentacoes = [
      ['Limpeza residencial', '15/12/2026', '+ R\$ 180,00'],
      ['Instalação elétrica', '14/12/2026', '+ R\$ 250,00'],
      ['Reparo hidráulico', '12/12/2026', '+ R\$ 150,00'],
      ['Saque realizado', '10/12/2026', '- R\$ 300,00'],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Histórico financeiro'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Movimentações da conta',
            style: TextStyle(fontSize: 21, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 15),
          ...movimentacoes.map(
            (item) {
              final entrada = item[2].startsWith('+');

              return Card(
                child: ListTile(
                  leading: CircleAvatar(
                    backgroundColor:
                        entrada ? Colors.green.shade100 : Colors.red.shade100,
                    child: Icon(
                      entrada ? Icons.arrow_downward : Icons.arrow_upward,
                      color: entrada ? Colors.green : Colors.red,
                    ),
                  ),
                  title: Text(item[0]),
                  subtitle: Text(item[1]),
                  trailing: Text(
                    item[2],
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: entrada ? Colors.green : Colors.red,
                    ),
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
