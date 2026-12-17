
import 'package:flutter/material.dart';
import '../core/cores.dart';

class EditarPerfilCliente extends StatelessWidget {
  const EditarPerfilCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Editar perfil'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Center(
            child: CircleAvatar(
              radius: 50,
              backgroundColor: AppColors.azul,
              child: Icon(Icons.person, size: 60, color: Colors.white),
            ),
          ),
          TextButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.camera_alt),
            label: const Text('Alterar foto'),
          ),
          const SizedBox(height: 15),
          _campo('Nome completo', 'Matheus Silva'),
          _campo('E-mail', 'matheus@email.com'),
          _campo('Telefone', '(11) 99999-9999'),
          _campo('CPF', '000.000.000-00'),
          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pop(context);
            },
            child: const Text('Salvar alterações'),
          ),
        ],
      ),
    );
  }

  Widget _campo(String titulo, String valor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 15),
      child: TextField(
        controller: TextEditingController(text: valor),
        decoration: InputDecoration(
          labelText: titulo,
          border: const OutlineInputBorder(),
          filled: true,
          fillColor: Colors.white,
        ),
      ),
    );
  }
}
