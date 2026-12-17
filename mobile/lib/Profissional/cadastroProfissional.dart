
import 'package:flutter/material.dart';
import '../core/cores.dart';

class CadastroProfissional extends StatefulWidget {
  const CadastroProfissional({super.key});

  @override
  State<CadastroProfissional> createState() =>
      _CadastroProfissionalState();
}

class _CadastroProfissionalState extends State<CadastroProfissional> {
  final nome = TextEditingController();
  final email = TextEditingController();
  final telefone = TextEditingController();
  final cpf = TextEditingController();
  final profissao = TextEditingController();
  final senha = TextEditingController();

  @override
  void dispose() {
    nome.dispose();
    email.dispose();
    telefone.dispose();
    cpf.dispose();
    profissao.dispose();
    senha.dispose();
    super.dispose();
  }

  Widget campo(
    String titulo,
    IconData icone,
    TextEditingController controller, {
    bool ocultar = false,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextField(
        controller: controller,
        obscureText: ocultar,
        decoration: InputDecoration(
          labelText: titulo,
          prefixIcon: Icon(icone),
          border: const OutlineInputBorder(),
          filled: true,
          fillColor: Colors.white,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Cadastro profissional'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const Icon(
              Icons.person_add_alt_1,
              color: AppColors.azul,
              size: 75,
            ),
            const SizedBox(height: 20),
            campo('Nome completo', Icons.person, nome),
            campo('E-mail', Icons.email, email),
            campo('Telefone', Icons.phone, telefone),
            campo('CPF', Icons.badge, cpf),
            campo('Profissão', Icons.work, profissao),
            campo('Senha', Icons.lock, senha, ocultar: true),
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
                          content: Text('Cadastro realizado.'),
                     ),
                                     );

                           Navigator.pushReplacementNamed(
                               context,
                                  '/Profissional/loginProfissional',
                                           );
                                          },
                                          child: const Text('Criar conta profissional'),
                                        ),
            ),
          ],
        ),
      ),
    );
  }
}
