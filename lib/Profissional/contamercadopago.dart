
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ContaMercadoPagoProfissional extends StatelessWidget {
  const ContaMercadoPagoProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Conta Mercado Pago'),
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
                  const Icon(
                    Icons.account_balance_wallet,
                    color: AppColors.azul,
                    size: 55,
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Conta conectada',
                    style: TextStyle(
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    'Exemplo de conta vinculada',
                    style: TextStyle(color: AppColors.textoSuave),
                  ),
                  const SizedBox(height: 12),
                  const Chip(
                    label: Text('Demonstração'),
                    backgroundColor: Color(0xFFE8F5E9),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 15),
          const Card(
            child: ListTile(
              leading: Icon(Icons.email, color: AppColors.azul),
              title: Text('E-mail da conta'),
              subtitle: Text('joao@email.com'),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.verified_user, color: AppColors.azul),
              title: Text('Situação'),
              subtitle: Text('Dados fictícios para demonstração'),
            ),
          ),
          const SizedBox(height: 20),
          OutlinedButton.icon(
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Desconexão demonstrativa.'),
                ),
              );
            },
            icon: const Icon(Icons.link_off),
            label: const Text('Desconectar conta'),
          ),
        ],
      ),
    );
  }
}
