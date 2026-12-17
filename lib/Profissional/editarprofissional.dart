
import 'package:flutter/material.dart';
import '../core/cores.dart';

class EditarPerfilProfissional extends StatefulWidget {
  const EditarPerfilProfissional({super.key});

  @override
  State<EditarPerfilProfissional> createState() =>
      _EditarPerfilProfissionalState();
}

class _EditarPerfilProfissionalState
    extends State<EditarPerfilProfissional> {
  final nome = TextEditingController(text: 'João da Silva');
  final profissao = TextEditingController(text: 'Eletricista');
  final telefone = TextEditingController(text: '(11) 99999-9999');
  final descricao = TextEditingController(
    text: 'Profissional com experiência em manutenção residencial.',
  );

  @override
  void dispose() {
    nome.dispose();
    profissao.dispose();
    telefone.dispose();
    descricao.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Editar perfil profissional'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Center(
            child: CircleAvatar(
              radius: 45,
              backgroundColor: AppColors.azul,
              child: Icon(Icons.person, size: 55, color: Colors.white),
            ),
          ),
          const SizedBox(height: 20),
          TextField(
            controller: nome,
            decoration: const InputDecoration(
              labelText: 'Nome completo',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: profissao,
            decoration: const InputDecoration(
              labelText: 'Profissão',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: telefone,
            keyboardType: TextInputType.phone,
            decoration: const InputDecoration(
              labelText: 'Telefone',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 15),
          TextField(
            controller: descricao,
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'Sobre mim',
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
                const SnackBar(content: Text('Perfil atualizado (demonstração)!')),
              );
            },
            child: const Text('Salvar alterações'),
          ),
        ],
      ),
    );
  }
}
