
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MeuPerfilProfissional extends StatelessWidget {
  const MeuPerfilProfissional({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Meu perfil profissional'),
        backgroundColor: AppColors.azul,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Center(
            child: CircleAvatar(
              radius: 55,
              backgroundColor: AppColors.azul,
              child: Icon(Icons.person, size: 65, color: Colors.white),
            ),
          ),
          const SizedBox(height: 15),
          const Center(
            child: Text(
              'João da Silva',
              style: TextStyle(fontSize: 23, fontWeight: FontWeight.bold),
            ),
          ),
          const Center(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.star, color: AppColors.laranja),
                Text(' 4.9 • 28 avaliações'),
              ],
            ),
          ),
          const SizedBox(height: 25),
          const Card(
            child: ListTile(
              leading: Icon(Icons.work, color: AppColors.azul),
              title: Text('Profissão'),
              subtitle: Text('Eletricista e encanador'),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.description, color: AppColors.azul),
              title: Text('Sobre mim'),
              subtitle: Text('Profissional com experiência em manutenção residencial.'),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.location_on, color: AppColors.azul),
              title: Text('Região de atendimento'),
              subtitle: Text('Taboão da Serra e região'),
            ),
          ),
          const Card(
            child: ListTile(
              leading: Icon(Icons.phone, color: AppColors.azul),
              title: Text('Telefone'),
              subtitle: Text('(11) 99999-9999'),
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(15),
            ),
            onPressed: () {},
            icon: const Icon(Icons.edit),
            label: const Text('Editar perfil'),
          ),
        ],
      ),
    );
  }
}
