
import 'package:flutter/material.dart';
import '../core/cores.dart';

class GerenciarEnderecoProfissional extends StatefulWidget {
  const GerenciarEnderecoProfissional({super.key});

  @override
  State<GerenciarEnderecoProfissional> createState() =>
      _GerenciarEnderecoProfissionalState();
}

class _GerenciarEnderecoProfissionalState
    extends State<GerenciarEnderecoProfissional> {
  final cep = TextEditingController();
  final rua = TextEditingController(text: 'Rua das Flores');
  final numero = TextEditingController(text: '120');
  final bairro = TextEditingController(text: 'Centro');
  final cidade = TextEditingController(text: 'Taboão da Serra');

  @override
  void dispose() {
    cep.dispose();
    rua.dispose();
    numero.dispose();
    bairro.dispose();
    cidade.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Gerenciar endereço'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Icon(Icons.location_on, size: 60, color: AppColors.azul),
          const Text(
            'Endereço profissional',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 20),
          TextField(
            controller: cep,
            decoration: const InputDecoration(
              labelText: 'CEP',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: rua,
            decoration: const InputDecoration(
              labelText: 'Rua',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: numero,
            decoration: const InputDecoration(
              labelText: 'Número',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: bairro,
            decoration: const InputDecoration(
              labelText: 'Bairro',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: cidade,
            decoration: const InputDecoration(
              labelText: 'Cidade',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 25),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Endereço salvo (demonstração)!')),
              );
            },
            child: const Text('Salvar endereço'),
          ),
        ],
      ),
    );
  }
}
