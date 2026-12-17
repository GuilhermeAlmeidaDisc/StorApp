
import 'package:flutter/material.dart';
import '../core/cores.dart';

class MapaCliente extends StatelessWidget {
  const MapaCliente({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Profissionais próximos'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          Expanded(
            child: Container(
              width: double.infinity,
              color: const Color(0xFFE5EAF0),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  const Icon(
                    Icons.map,
                    size: 180,
                    color: Color(0xFFB6C3D1),
                  ),
                  Positioned(
                    top: 70,
                    left: 55,
                    child: _marcador(),
                  ),
                  Positioned(
                    top: 160,
                    right: 65,
                    child: _marcador(),
                  ),
                  Positioned(
                    bottom: 85,
                    left: 130,
                    child: _marcador(),
                  ),
                  const Positioned(
                    top: 15,
                    child: Text(
                      'Mapa demonstrativo',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: AppColors.azulEscuro,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          Container(
            padding: const EdgeInsets.all(18),
            color: Colors.white,
            child: const Row(
              children: [
                Icon(Icons.location_on, color: AppColors.laranja),
                SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'Os profissionais aparecerão aqui conforme sua localização.',
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _marcador() {
    return const CircleAvatar(
      backgroundColor: AppColors.laranja,
      child: Icon(Icons.person, color: Colors.white),
    );
  }
}
