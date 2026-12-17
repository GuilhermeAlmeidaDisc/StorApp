
import 'package:flutter/material.dart';
import '../core/cores.dart';

class RecuperarSenhaProfissional extends StatelessWidget {
  const RecuperarSenhaProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    final email = TextEditingController();

    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
        title: const Text('Recuperar senha'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Icon(Icons.lock_reset, size: 65, color: AppColors.azul),
            const SizedBox(height: 20),
            const Text(
              'Esqueceu sua senha?',
              style: TextStyle(fontSize: 25, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            const Text('Informe seu e-mail para receber as instruções de recuperação.'),
            const SizedBox(height: 25),
            TextField(
              controller: email,
              decoration: const InputDecoration(
                labelText: 'E-mail',
                prefixIcon: Icon(Icons.email),
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.laranja,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.all(15),
                ),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Solicitação demonstrativa enviada!')),
                  );
                },
                child: const Text('Enviar instruções'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
