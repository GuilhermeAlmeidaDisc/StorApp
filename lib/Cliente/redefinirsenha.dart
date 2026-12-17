
import 'package:flutter/material.dart';
import 'package:mobile/core/cores.dart';

class RedefinirSenhaCliente extends StatelessWidget {
  const RedefinirSenhaCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Redefinir senha'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.password,
              size: 85,
              color: AppColors.azul,
            ),
            const SizedBox(height: 25),
            const Text(
              'Crie uma nova senha',
              style: TextStyle(
                fontSize: 23,
                fontWeight: FontWeight.bold,
                color: AppColors.azulEscuro,
              ),
            ),
            const SizedBox(height: 25),
            const TextField(
              obscureText: true,
              decoration: InputDecoration(
                labelText: 'Nova senha',
                prefixIcon: Icon(Icons.lock),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 18),
            const TextField(
              obscureText: true,
              decoration: InputDecoration(
                labelText: 'Confirmar senha',
                prefixIcon: Icon(Icons.lock_outline),
                filled: true,
                fillColor: Colors.white,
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
                  padding: const EdgeInsets.all(17),
                ),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Redefinição demonstrativa.'),
                    ),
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
  