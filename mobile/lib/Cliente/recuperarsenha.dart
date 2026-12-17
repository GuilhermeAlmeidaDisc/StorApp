
import 'package:flutter/material.dart';
import 'package:mobile/core/cores.dart';

class RecuperarSenhaCliente extends StatelessWidget {
  const RecuperarSenhaCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Recuperar senha'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.lock_reset,
              size: 90,
              color: AppColors.azul,
            ),
            const SizedBox(height: 25),
            const Text(
              'Esqueceu sua senha?',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppColors.azulEscuro,
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Informe seu e-mail para receber as instruções '
              'de recuperação.',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.textoSuave),
            ),
            const SizedBox(height: 25),
            const TextField(
              keyboardType: TextInputType.emailAddress,
              decoration: InputDecoration(
                labelText: 'E-mail',
                prefixIcon: Icon(Icons.email),
                filled: true,
                fillColor: Colors.white,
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
                  padding: const EdgeInsets.all(17),
                ),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Solicitação demonstrativa enviada.'),
                    ),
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
