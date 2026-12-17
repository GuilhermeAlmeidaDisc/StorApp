
import 'package:flutter/material.dart';
import 'package:mobile/core/cores.dart';

class SplashCliente extends StatefulWidget {
  const SplashCliente({super.key});

  @override
  State<SplashCliente> createState() => _SplashClienteState();
}

class _SplashClienteState extends State<SplashCliente> {

  @override
  void initState() {
    super.initState();
    iniciarSplash();
  }

  Future<void> iniciarSplash() async {
    await Future.delayed(const Duration(seconds: 3));

    if (!mounted) return;

    Navigator.pushReplacementNamed(
      context,
      '/Cliente/onboarding',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.azulEscuro,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.storefront,
              color: Colors.white,
              size: 90,
            ),

            const SizedBox(height: 20),

            const Text(
              'StorAPP',
              style: TextStyle(
                color: Colors.white,
                fontSize: 38,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 10),

            const Text(
              'Serviços perto de você!',
              style: TextStyle(
                color: Colors.white70,
                fontSize: 16,
              ),
            ),

            const SizedBox(height: 40),

            const CircularProgressIndicator(
              color: AppColors.laranja,
            ),
          ],
        ),
      ),
    );
  }
}
