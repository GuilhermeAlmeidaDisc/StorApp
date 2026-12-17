
import 'package:flutter/material.dart';
import '../core/cores.dart';

class PerfilProfissionalCliente extends StatelessWidget {
  const PerfilProfissionalCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Perfil profissional'),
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
            'Carlos Oliveira',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const Text(
            'Eletricista profissional',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.textoSuave),
          ),
          const SizedBox(height: 15),
          const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.star, color: AppColors.laranja),
              Text(' 4.9  |  85 avaliações'),
            ],
          ),
          const SizedBox(height: 25),
          const Text(
            'Sobre o profissional',
            style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          const Text(
            'Profissional especializado em instalações elétricas, '
            'manutenção e reparos residenciais.',
          ),
          const SizedBox(height: 25),
          const Text(
            'Serviços oferecidos',
            style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
          ),
          Card(
            child: ListTile(
              leading: const Icon(Icons.electrical_services,
                  color: AppColors.laranja),
              title: const Text('Instalação elétrica'),
              subtitle: const Text('A partir de R\$ 100,00'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16),
              onTap: () {
                Navigator.pushNamed(context, '/Cliente/detalhes');
              },
            ),
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.laranja,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.all(16),
            ),
            onPressed: () {
              Navigator.pushNamed(context, '/Cliente/solicitacaoservico');
            },
            child: const Text('Contratar profissional'),
          ),
        ],
      ),
    );
  }
}
