  
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:mobile/core/cores.dart';
import 'package:mobile/Services/api_services.dart';

class PesquisaCliente extends StatefulWidget {
  const PesquisaCliente({super.key});

  @override
  State<PesquisaCliente> createState() => _PesquisaClienteState();
}

class _PesquisaClienteState extends State<PesquisaCliente> {
  final TextEditingController _pesquisaController =
      TextEditingController();

  List<Map<String, dynamic>> colaboradores = [];

  bool carregando = false;
  String? erro;

  Future<void> _buscarProfissionais() async {
    setState(() {
      carregando = true;
      erro = null;
    });

    try {
      // Verifica se a localização está ativada.
      bool servicoAtivo =
          await Geolocator.isLocationServiceEnabled();

      if (!servicoAtivo) {
        throw Exception(
          'Ative a localização do seu dispositivo ou navegador.',
        );
      }

      // Verifica a permissão de localização.
      LocationPermission permissao =
          await Geolocator.checkPermission();

      if (permissao == LocationPermission.denied) {
        permissao = await Geolocator.requestPermission();
      }

      if (permissao == LocationPermission.denied ||
          permissao == LocationPermission.deniedForever) {
        throw Exception(
          'Permita o acesso à localização para encontrar profissionais próximos.',
        );
      }

      // Obtém latitude e longitude.
      Position posicao =
          await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
        ),
      );

      // Consulta o backend.
      final resultado =
          await ApiService.buscarColaboradoresProximos(
        latitude: posicao.latitude,
        longitude: posicao.longitude,
      );

      if (!mounted) return;

      setState(() {
        colaboradores = resultado;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        erro = e.toString().replaceFirst('Exception: ', '');
      });
    } finally {
      if (mounted) {
        setState(() {
          carregando = false;
        });
      }
    }
  }

  List<Map<String, dynamic>> get colaboradoresFiltrados {
    final pesquisa =
        _pesquisaController.text.trim().toLowerCase();

    if (pesquisa.isEmpty) {
      return colaboradores;
    }

    return colaboradores.where((colaborador) {
      final nome =
          (colaborador['nome'] ?? '').toString().toLowerCase();

      final bio =
          (colaborador['bio'] ?? '').toString().toLowerCase();

      return nome.contains(pesquisa) ||
          bio.contains(pesquisa);
    }).toList();
  }

  @override
  void dispose() {
    _pesquisaController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      appBar: AppBar(
        title: const Text('Pesquisar serviços'),
        backgroundColor: AppColors.azulEscuro,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          TextField(
            controller: _pesquisaController,
            onChanged: (_) {
              setState(() {});
            },
            onSubmitted: (_) => _buscarProfissionais(),
            decoration: InputDecoration(
              hintText: 'Digite um serviço ou profissional',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: IconButton(
                icon: const Icon(Icons.arrow_forward),
                onPressed: _buscarProfissionais,
              ),
              filled: true,
              fillColor: Colors.white,
              border: const OutlineInputBorder(),
            ),
          ),

          const SizedBox(height: 15),

          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed:
                  carregando ? null : _buscarProfissionais,
              icon: const Icon(Icons.location_on),
              label: const Text(
                'Buscar profissionais próximos',
              ),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.azul,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.all(15),
              ),
            ),
          ),

          const SizedBox(height: 20),

          const Text(
            'Pesquisas populares',
            style: TextStyle(
              fontSize: 19,
              fontWeight: FontWeight.bold,
              color: AppColors.azulEscuro,
            ),
          ),

          const SizedBox(height: 15),

          _resultado(
            'Eletricista',
            'Profissionais de instalações elétricas',
            Icons.electrical_services,
          ),
          _resultado(
            'Diarista',
            'Serviços de limpeza residencial',
            Icons.cleaning_services,
          ),
          _resultado(
            'Pedreiro',
            'Reformas e construções',
            Icons.construction,
          ),
          _resultado(
            'Manicure',
            'Cuidados com unhas e beleza',
            Icons.spa,
          ),

          const SizedBox(height: 20),

          const Text(
            'Profissionais próximos',
            style: TextStyle(
              fontSize: 19,
              fontWeight: FontWeight.bold,
              color: AppColors.azulEscuro,
            ),
          ),

          const SizedBox(height: 15),

          if (carregando)
            const Center(
              child: CircularProgressIndicator(),
            ),

          if (erro != null)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(15),
                child: Text(
                  erro!,
                  style: const TextStyle(color: Colors.red),
                ),
              ),
            ),

          if (!carregando &&
              erro == null &&
              colaboradores.isEmpty)
            const Text(
              'Clique em "Buscar profissionais próximos" para encontrar profissionais na sua região.',
            ),

          if (!carregando)
            ...colaboradoresFiltrados.map(_cardProfissional),

          if (!carregando &&
              colaboradores.isNotEmpty &&
              colaboradoresFiltrados.isEmpty)
            const Text(
              'Nenhum profissional encontrado com essa pesquisa.',
            ),
        ],
      ),
    );
  }

  Widget _resultado(
    String titulo,
    String descricao,
    IconData icone,
  ) {
    return Card(
      color: Colors.white,
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: AppColors.azul.withOpacity(.10),
          child: Icon(icone, color: AppColors.azul),
        ),
        title: Text(titulo),
        subtitle: Text(descricao),
        trailing: const Icon(
          Icons.arrow_forward_ios,
          size: 16,
        ),
        onTap: () {
          _pesquisaController.text = titulo;
          setState(() {});
          _buscarProfissionais();
        },
      ),
    );
  }

  Widget _cardProfissional(
    Map<String, dynamic> profissional,
  ) {
    final nome = profissional['nome'] ?? 'Profissional';
    final bio = profissional['bio'] ?? 'Sem descrição';
    final avaliacao =
        profissional['media_avaliacao'] ?? 0;
    final distancia =
        profissional['distancia_km'] ?? 0;

    return Card(
      color: Colors.white,
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor:
              AppColors.azul.withOpacity(.10),
          child: const Icon(
            Icons.person,
            color: AppColors.azul,
          ),
        ),
        title: Text(
          nome.toString(),
          style: const TextStyle(
            fontWeight: FontWeight.bold,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(bio.toString()),
            const SizedBox(height: 5),
            Text('Avaliação: $avaliacao'),
            Text('Distância: $distancia km'),
          ],
        ),
        isThreeLine: true,
      ),
    );
  }
}
