
import 'package:flutter/material.dart';
import '../core/cores.dart';

class SplashProfissional extends StatelessWidget {
  const SplashProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.azulEscuro,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.work,
              color: Colors.white,
              size: 90,
            ),
            const SizedBox(height: 20),
            const Text(
              'StorAPP Profissional',
              style: TextStyle(
                color: Colors.white,
                fontSize: 28,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Seu trabalho mais perto de novos clientes.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 35),
            ElevatedButton(
              onPressed: () {
                Navigator.pushNamed(
                  context,
                  '/Profissional/onboarding',
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.laranja,
                foregroundColor: Colors.white,
              ),
              child: const Text('Começar'),
            ),
          ],
        ),
      ),
    );
  }
}
