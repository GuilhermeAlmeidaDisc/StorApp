
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ResumoPedidoCliente extends StatelessWidget {
  const ResumoPedidoCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Resumo do pedido'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text(
            'Confira seu pedido',
            style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 20),
          const Card(
            child: Column(
              children: [
                ListTile(
                  leading: Icon(Icons.electrical_services,
                      color: AppColors.laranja),
                  title: Text('Instalação elétrica'),
                  subtitle: Text('Carlos Oliveira'),
                ),
                Divider(),
                ListTile(
                  leading: Icon(Icons.location_on, color: AppColors.laranja),
                  title: Text('Endereço'),
                  subtitle: Text('Rua das Flores, 120'),
                ),
                Divider(),
                ListTile(
                  leading: Icon(Icons.calendar_month,
                      color: AppColors.laranja),
                  title: Text('Data'),
                  subtitle: Text('A combinar com o profissional'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          const Card(
            child: Padding(
              padding: EdgeInsets.all(18),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Valor estimado'),
                      Text('R\$ 100,00'),
                    ],
                  ),
                  SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Total estimado',
                        style: TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        'R\$ 100,00',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          color: AppColors.laranja,
                          fontSize: 20,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 25),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pushNamed(context, '/Cliente/pagamento');
            },
            child: const Text('Continuar para pagamento'),
          ),
        ],
      ),
    );
  }
}
