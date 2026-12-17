
import 'package:flutter/material.dart';
import '../core/cores.dart';

class NotificacoesProfissional extends StatelessWidget {
  const NotificacoesProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final notificacoes = [
      ['Nova solicitação', 'Maria solicitou um serviço de limpeza.', Icons.assignment],
      ['Pagamento recebido', 'Você recebeu R\$ 180,00.', Icons.attach_money],
      ['Nova avaliação', 'Carlos avaliou seu último serviço.', Icons.star],
      ['Lembrete', 'Você tem um serviço agendado amanhã.', Icons.calendar_today],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Notificações'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(12),
        itemCount: notificacoes.length,
        itemBuilder: (context, index) {
          final item = notificacoes[index];

          return Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppColors.azul.withValues(alpha: 0.1),
                child: Icon(item[2] as IconData, color: AppColors.azul),
              ),
              title: Text(item[0] as String),
              subtitle: Text(item[1] as String),
              trailing: const Icon(
                Icons.circle,
                color: AppColors.laranja,
                size: 10,
              ),
            ),
          );
        },
      ),
    );
  }
}
