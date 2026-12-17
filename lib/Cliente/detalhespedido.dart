
import 'package:flutter/material.dart';
import '../core/cores.dart';

class DetalhesPedidoCliente extends StatelessWidget {
  const DetalhesPedidoCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Detalhes do pedido'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Card(
            child: Padding(
              padding: EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Pedido #00125',
                    style: TextStyle(
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  SizedBox(height: 12),
                  Text('Serviço: Instalação elétrica'),
                  Text('Profissional: Carlos Oliveira'),
                  Text('Valor estimado: R\$ 100,00'),
                  Text('Data: A combinar'),
                  SizedBox(height: 15),
                  Chip(
                    label: Text('Em andamento'),
                    backgroundColor: Color(0xFFE3F2FD),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'Acompanhamento',
            style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 15),
          const ListTile(
            leading: Icon(Icons.check_circle, color: Colors.green),
            title: Text('Pedido solicitado'),
            subtitle: Text('Sua solicitação foi registrada.'),
          ),
          const ListTile(
            leading: Icon(Icons.check_circle, color: Colors.green),
            title: Text('Profissional selecionado'),
            subtitle: Text('Carlos Oliveira recebeu o pedido.'),
          ),
          const ListTile(
            leading: Icon(Icons.pending, color: AppColors.laranja),
            title: Text('Serviço em andamento'),
            subtitle: Text('Aguardando atualização.'),
          ),
          const SizedBox(height: 20),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.azul,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pushNamed(context, '/Cliente/chat');
            },
            icon: const Icon(Icons.chat),
            label: const Text('Conversar com profissional'),
          ),
        ],
      ),
    );
  }
}
