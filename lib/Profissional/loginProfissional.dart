
import 'package:flutter/material.dart';
import '../core/cores.dart';

class LoginProfissional extends StatelessWidget {
  const LoginProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Login profissional'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(22),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.work_outline,
              color: AppColors.azul,
              size: 85,
            ),
            const SizedBox(height: 25),
            const TextField(
              decoration: InputDecoration(
                labelText: 'E-mail profissional',
                prefixIcon: Icon(Icons.email),
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            const SizedBox(height: 18),
            const TextField(
              obscureText: true,
              decoration: InputDecoration(
                labelText: 'Senha',
                prefixIcon: Icon(Icons.lock),
                border: OutlineInputBorder(),
                filled: true,
                fillColor: Colors.white,
              ),
            ),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(onPressed: () {
                  Navigator.pushNamed(context, '/Profissional/recuperarsenhaPro',);
              },
              child: const Text("Esquci minha senha"),
               ),
            ),
            const SizedBox(height: 15),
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
       content: Text('Login.'),
            ),
              );

            Navigator.pushReplacementNamed(
          context,
    '/Profissional/painelinicial',
           );
              },
              child: const Text('Entrar'),
              ),
            ),
            TextButton(
              onPressed: () {
                Navigator.pushNamed(
                  context,
                  '/Profissional/cadastroProfissional',
                );
              },
              child: const Text('Quero me cadastrar como profissional'),
            ),
          ],
        ),
      ),
    );
  }
}
