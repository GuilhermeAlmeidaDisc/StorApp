
import 'package:flutter/material.dart';
import '../core/cores.dart';

class PainelFinanceiroProfissional extends StatelessWidget {
  const PainelFinanceiroProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Painel financeiro'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: AppColors.azul,
            child: const Padding(
              padding: EdgeInsets.all(22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Saldo disponível',
                      style: TextStyle(color: Colors.white)),
                  SizedBox(height: 10),
                  Text(
                    'R\$ 2.450,00',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 30,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 15),
          const Row(
            children: [
              Expanded(
                child: Card(
                  child: Padding(
                    padding: EdgeInsets.all(15),
                    child: Column(
                      children: [
                        Icon(Icons.trending_up, color: Colors.green),
                        Text('Este mês'),
                        Text(
                          'R\$ 3.200',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              Expanded(
                child: Card(
                  child: Padding(
                    padding: EdgeInsets.all(15),
                    child: Column(
                      children: [
                        Icon(Icons.pending, color: AppColors.laranja),
                        Text('Pendente'),
                        Text(
                          'R\$ 750',
                          style: TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          const Text(
            'Últimas movimentações',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.arrow_downward, color: Colors.green),
              title: Text('Serviço de limpeza'),
              subtitle: Text('15/12/2026'),
              trailing: Text('+ R\$ 180,00'),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.arrow_downward, color: Colors.green),
              title: Text('Instalação elétrica'),
              subtitle: Text('14/12/2026'),
              trailing: Text('+ R\$ 250,00'),
            ),
          ),
        ],
      ),
    );
  }
}
