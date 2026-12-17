
import 'package:flutter/material.dart';
import '../core/cores.dart';

class DetalhesSolicitacaoProfissional extends StatelessWidget {
  const DetalhesSolicitacaoProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Detalhes da solicitação'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Text('Limpeza residencial',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
          const SizedBox(height: 15),
          const Card(
            child: ListTile(
              leading: CircleAvatar(child: Icon(Icons.person)),
              title: Text('Maria Oliveira'),
              subtitle: Text('Cliente desde 2026'),
            ),
          ),
          const SizedBox(height: 15),
          const Text('Informações do serviço',
              style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold)),
          const ListTile(
            leading: Icon(Icons.calendar_today, color: AppColors.azul),
            title: Text('Data'),
            subtitle: Text('20/12/2026 às 14:00'),
          ),
          const ListTile(
            leading: Icon(Icons.location_on, color: AppColors.azul),
            title: Text('Endereço'),
            subtitle: Text('Rua das Flores, 120 - Centro'),
          ),
          const ListTile(
            leading: Icon(Icons.description, color: AppColors.azul),
            title: Text('Descrição'),
            subtitle: Text('Limpeza completa de apartamento.'),
          ),
          const ListTile(
            leading: Icon(Icons.attach_money, color: AppColors.azul),
            title: Text('Valor oferecido'),
            subtitle: Text('R\$ 180,00'),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Solicitação aceita (demonstração)!')),
              );
            },
            child: const Text('Aceitar solicitação'),
          ),
          OutlinedButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Voltar'),
          ),
        ],
      ),
    );
  }
}
