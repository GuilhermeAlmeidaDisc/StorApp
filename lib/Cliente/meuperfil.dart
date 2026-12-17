
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MeuPerfilCliente extends StatelessWidget {
  const MeuPerfilCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meu perfil'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const CircleAvatar(
            radius: 55,
            backgroundColor: AppColors.azul,
            child: Icon(Icons.person, size: 65, color: Colors.white),
          ),
          const SizedBox(height: 15),
          const Text(
            'Matheus Silva',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
          ),
          const Text(
            'matheus@email.com',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.textoSuave),
          ),
          const SizedBox(height: 30),
          _opcao(context, Icons.edit, 'Editar perfil',
              '/cliente/editar-perfil'),
          _opcao(context, Icons.location_on, 'Meus endereços',
              '/cliente/enderecos'),
          _opcao(context, Icons.favorite, 'Favoritos',
              '/cliente/favoritos'),
          _opcao(context, Icons.assignment, 'Meus pedidos',
              '/cliente/meus-pedidos'),
          _opcao(context, Icons.notifications, 'Notificações',
              '/cliente/notificacoes'),
          ListTile(
            leading: const Icon(Icons.logout, color: Colors.red),
            title: const Text('Sair'),
            onTap: () {
              Navigator.pushNamedAndRemoveUntil(
                context,
                '/cliente/login',
                (route) => false,
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _opcao(
    BuildContext context,
    IconData icone,
    String titulo,
    String rota,
  ) {
    return Card(
      color: Colors.white,
      child: ListTile(
        leading: Icon(icone, color: AppColors.azul),
        title: Text(titulo),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: () => Navigator.pushNamed(context, rota),
      ),
    );
  }
}
