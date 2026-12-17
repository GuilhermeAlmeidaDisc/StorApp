
import 'package:flutter/material.dart';
import '../core/cores.dart';

class PainelInicialProfissional extends StatelessWidget {
  const PainelInicialProfissional({super.key});

  Widget indicador(String titulo, String valor, IconData icone) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            children: [
              Icon(icone, color: AppColors.laranja, size: 30),
              const SizedBox(height: 8),
              Text(valor,
                  style: const TextStyle(
                      fontSize: 22, fontWeight: FontWeight.bold)),
              Text(titulo, textAlign: TextAlign.center),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Painel profissional'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Olá, João!',
            style: TextStyle(fontSize: 25, fontWeight: FontWeight.bold),
          ),
          const Text('Confira o resumo da sua conta.'),
          const SizedBox(height: 20),
          Row(
            children: [
              indicador('Solicitações', '8', Icons.assignment),
              indicador('Concluídos', '24', Icons.check_circle),
            ],
          ),
          Row(
            children: [
              indicador('Avaliação', '4.9', Icons.star),
              indicador('Ganhos', 'R\$ 2.450', Icons.attach_money),
            ],
          ),
          const SizedBox(height: 20),
          const Text('Atividades recentes',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          const Card(
            child: ListTile(
              leading: Icon(Icons.cleaning_services, color: AppColors.azul),
              title: Text('Limpeza residencial'),
              subtitle: Text('Nova solicitação recebida'),
              trailing: Icon(Icons.arrow_forward_ios),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.build, color: AppColors.azul),
              title: Text('Reparo hidráulico'),
              subtitle: Text('Serviço concluído'),
              trailing: Icon(Icons.check_circle, color: Colors.green),
            ),
          ),
        ],
      ),
    );
  }
}
      