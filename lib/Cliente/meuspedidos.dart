
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MeusPedidosCliente extends StatelessWidget {
  const MeusPedidosCliente({super.key});

  @override
  Widget build(BuildContext context) {
    final pedidos = [
      ['Instalação elétrica', 'Carlos Oliveira', 'Em andamento'],
      ['Limpeza residencial', 'Mariana Souza', 'Concluído'],
      ['Reparo hidráulico', 'João Pedro', 'Aguardando confirmação'],
    ];

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meus pedidos'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(15),
        itemCount: pedidos.length,
        itemBuilder: (context, index) {
          final pedido = pedidos[index];

          return Card(
            color: Colors.white,
            margin: const EdgeInsets.only(bottom: 15),
            child: ListTile(
              leading: const CircleAvatar(
                backgroundColor: AppColors.azul,
                child: Icon(Icons.assignment, color: Colors.white),
              ),
              title: Text(pedido[0]),
              subtitle: Text('${pedido[1]}\n${pedido[2]}'),
              isThreeLine: true,
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {
                Navigator.pushNamed(context, '/Cliente/detalhespedido');
              },
            ),
          );
        },
      ),
    );
  }
}
