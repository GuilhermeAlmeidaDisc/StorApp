
import 'package:flutter/material.dart';
import '../core/cores.dart';

class OnboardingProfissional extends StatelessWidget {
  const OnboardingProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(25),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.business_center,
                color: AppColors.azul,
                size: 110,
              ),
              const SizedBox(height: 30),
              const Text(
                'Conquiste novos clientes!',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 27,
                  fontWeight: FontWeight.bold,
                  color: AppColors.azulEscuro,
                ),
              ),
              const SizedBox(height: 15),
              const Text(
                'Cadastre seus serviços, receba solicitações '
                'e divulgue seu trabalho para pessoas próximas.',
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.textoSuave),
              ),
              const SizedBox(height: 40),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.laranja,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.all(17),
                  ),
                  onPressed: () {
                    Navigator.pushNamed(
                      context,
                      '/Profissional/loginProfissional',
                    );
                  },
                  child: const Text('Continuar'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
