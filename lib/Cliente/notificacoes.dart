
import 'package:flutter/material.dart';
import '../core/cores.dart';

class NotificacoesCliente extends StatelessWidget {
  const NotificacoesCliente({super.key});

  @override
  Widget build(BuildContext context) {
    final notificacoes = [
      ['Pedido aceito', 'Carlos aceitou sua solicitação.', Icons.check_circle],
      ['Nova mensagem', 'Você recebeu uma mensagem.', Icons.chat],
      ['Avalie o serviço', 'Conte como foi sua experiência.', Icons.star],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Notificações'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(15),
        itemCount: notificacoes.length,
        itemBuilder: (context, index) {
          final item = notificacoes[index];

          return Card(
            color: Colors.white,
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppColors.azul.withOpacity(.1),
                child: Icon(
                  item[2] as IconData,
                  color: AppColors.laranja,
                ),
              ),
              title: Text(item[0] as String),
              subtitle: Text(item[1] as String),
              trailing: const Icon(Icons.circle, size: 10,
                  color: AppColors.laranja),
            ),
          );
        },
      ),
    );
  }
}
    