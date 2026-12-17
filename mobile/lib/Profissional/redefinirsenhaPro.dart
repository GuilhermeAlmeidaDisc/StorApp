
import 'package:flutter/material.dart';
import '../core/cores.dart';

class RedefinirSenhaProfissional extends StatefulWidget {
  const RedefinirSenhaProfissional({super.key});

  @override
  State<RedefinirSenhaProfissional> createState() =>
      _RedefinirSenhaProfissionalState();
}

class _RedefinirSenhaProfissionalState
    extends State<RedefinirSenhaProfissional> {
  final senha = TextEditingController();
  final confirmarSenha = TextEditingController();

  @override
  void dispose() {
    senha.dispose();
    confirmarSenha.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Nova senha'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            const Icon(Icons.password, size: 65, color: AppColors.azul),
            const Text(
              'Crie uma nova senha',
              style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 25),
            TextField(
              controller: senha,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'Nova senha',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 15),
            TextField(
              controller: confirmarSenha,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'Confirmar senha',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 25),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.laranja,
                  foregroundColor: Colors.white,
                ),
                onPressed: () {
                  if (senha.text.isEmpty ||
                      senha.text != confirmarSenha.text) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Verifique as senhas.')),
                    );
                    return;
                  }

                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Senha alterada (demonstração)!')),
                  );
                },
                child: const Text('Salvar nova senha'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
