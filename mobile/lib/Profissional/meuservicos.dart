
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MeusServicosProfissional extends StatelessWidget {
  const MeusServicosProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final servicos = [
      ['Limpeza residencial', 'R\$ 180,00', Icons.cleaning_services],
      ['Instalação elétrica', 'R\$ 120,00', Icons.electrical_services],
      ['Reparo hidráulico', 'R\$ 150,00', Icons.plumbing],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meus serviços'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: AppColors.laranja,
        foregroundColor: Colors.white,
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: servicos.length,
        itemBuilder: (context, index) {
          final servico = servicos[index];

          return Card(
            child: ListTile(
              leading: Icon(servico[2] as IconData,
                  color: AppColors.azul, size: 32),
              title: Text(servico[0] as String),
              subtitle: Text(servico[1] as String),
              trailing: PopupMenuButton<String>(
                onSelected: (opcao) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('$opcao (demonstração)')),
                  );
                },
                itemBuilder: (context) => const [
                  PopupMenuItem(value: 'Editar', child: Text('Editar')),
                  PopupMenuItem(value: 'Excluir', child: Text('Excluir')),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
