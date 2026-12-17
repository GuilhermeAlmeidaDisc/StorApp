
import 'package:flutter/material.dart';
import '../core/cores.dart';

class ConfiguracoesContaProfissional extends StatefulWidget {
  const ConfiguracoesContaProfissional({super.key});

  @override
  State<ConfiguracoesContaProfissional> createState() =>
      _ConfiguracoesContaProfissionalState();
}

class _ConfiguracoesContaProfissionalState
    extends State<ConfiguracoesContaProfissional> {
  bool notificacoes = true;
  bool receberEmails = false;
  bool perfilVisivel = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Configurações da conta'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Preferências',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          Card(
            child: SwitchListTile(
              title: const Text('Receber notificações'),
              subtitle: const Text('Avisos de solicitações e pagamentos'),
              value: notificacoes,
              activeThumbColor: AppColors.laranja,
              onChanged: (valor) {
                setState(() => notificacoes = valor);
              },
            ),
          ),
          Card(
            child: SwitchListTile(
              title: const Text('Receber e-mails'),
              subtitle: const Text('Novidades e informações da plataforma'),
              value: receberEmails,
              activeThumbColor: AppColors.laranja,
              onChanged: (valor) {
                setState(() => receberEmails = valor);
              },
            ),
          ),
          Card(
            child: SwitchListTile(
              title: const Text('Perfil visível'),
              subtitle: const Text('Permitir que clientes encontrem seu perfil'),
              value: perfilVisivel,
              activeThumbColor: AppColors.laranja,
              onChanged: (valor) {
                setState(() => perfilVisivel = valor);
              },
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'Segurança e conta',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          Card(
            child: ListTile(
              leading: const Icon(Icons.lock, color: AppColors.azul),
              title: const Text('Alterar senha'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () => Navigator.pushNamed(
                context,
                '/profissional/redefinir-senha',
              ),
            ),
          ),
          Card(
            child: ListTile(
              leading: const Icon(Icons.privacy_tip, color: AppColors.azul),
              title: const Text('Privacidade'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {},
            ),
          ),
          Card(
            child: ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text('Sair da conta'),
              onTap: () {
                Navigator.pushNamedAndRemoveUntil(
                  context,
                  '/profissional/login',
                  (route) => false,
                );
              },
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Configurações salvas (demonstração)!'),
                ),
              );
            },
            child: const Text('Salvar configurações'),
          ),
        ],
      ),
    );
  }
}
