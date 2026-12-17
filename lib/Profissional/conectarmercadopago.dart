
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ConectarMercadoPago extends StatelessWidget {
  const ConectarMercadoPago({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Conectar Mercado Pago'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.account_balance_wallet,
              size: 85,
              color: AppColors.azul,
            ),
            const SizedBox(height: 20),
            const Text(
              'Receba seus pagamentos pelo Mercado Pago',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 15),
            const Text(
              'Conecte sua conta para gerenciar seus recebimentos e acompanhar suas transações.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 30),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.laranja,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.all(16),
                ),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text(
                        'Conexão demonstrativa. A integração real ainda precisa ser configurada.',
                      ),
                    ),
                  );
                },
                child: const Text('Conectar minha conta'),
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'A conexão real dependerá da integração segura com o Mercado Pago.',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.textoSuave, fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }
}
