
import 'package:flutter/material.dart';
import '../core/cores.dart';

class EnderecosCliente extends StatelessWidget {
  const EnderecosCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meus endereços'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: AppColors.laranja,
        foregroundColor: Colors.white,
        onPressed: () {
          Navigator.pushNamed(context, '/cliente/cadastro-endereco');
        },
        child: const Icon(Icons.add),
      ),
      body: ListView(
        padding: const EdgeInsets.all(15),
        children: [
          _endereco('Casa', 'Rua das Flores, 120', 'Taboão da Serra - SP'),
          _endereco('Trabalho', 'Avenida Central, 500', 'São Paulo - SP'),
        ],
      ),
    );
  }

  Widget _endereco(String titulo, String rua, String cidade) {
    return Card(
      color: Colors.white,
      margin: const EdgeInsets.only(bottom: 15),
      child: ListTile(
        leading: const Icon(Icons.location_on, color: AppColors.laranja),
        title: Text(titulo),
        subtitle: Text('$rua\n$cidade'),
        isThreeLine: true,
        trailing: const Icon(Icons.edit, color: AppColors.azul),
      ),
    );
  }
}
