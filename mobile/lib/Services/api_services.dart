
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  static const String baseUrl =
      'https://backend-storapp.onrender.com';

  static String? token;
  static Map<String, dynamic>? usuarioLogado;

  static Future<Map<String, dynamic>> loginCliente(
    String email,
    String senha,
  ) async {
    final resposta = await http.post(
      Uri.parse('$baseUrl/usuarios/login-cliente'),
      headers: {
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'email': email,
        'senha': senha,
      }),
    );

    final dados = jsonDecode(resposta.body);

    if (resposta.statusCode == 200) {
      token = dados['token'];
      usuarioLogado =
          Map<String, dynamic>.from(dados['usuario']);

      return usuarioLogado!;
    }

    throw Exception(
      dados['mensagem'] ?? 'Não foi possível realizar o login.',
    );
  }

  static Future<bool> testarConexao() async {
    try {
      final resposta = await http.get(
        Uri.parse('$baseUrl/health'),
      );

      return resposta.statusCode == 200;
    } catch (erro) {
      print('Erro ao conectar: $erro');
      return false;
    }
  }

  static Future<void> cadastrarCliente({
    required String nome,
    required String email,
    required String telefone,
    required String senha,
  }) async {
    final resposta = await http.post(
      Uri.parse('$baseUrl/usuarios/cadastro'),
      headers: {
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'nome': nome,
        'email': email,
        'telefone': telefone,
        'senha': senha,
        'tipo': 'cliente',
      }),
    );

    final dados = jsonDecode(resposta.body);

    if (resposta.statusCode != 200 &&
        resposta.statusCode != 201) {
      throw Exception(
        dados['mensagem'] ?? 'Não foi possível realizar o cadastro.',
      );
    }
  }

  // Buscar profissionais próximos da localização do cliente.
  static Future<List<Map<String, dynamic>>>
      buscarColaboradoresProximos({
    required double latitude,
    required double longitude,
  }) async {
    if (token == null) {
      throw Exception('Você precisa estar logado para pesquisar.');
    }

    final resposta = await http.post(
      Uri.parse('$baseUrl/colaboradores/proximos'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'latitude': latitude,
        'longitude': longitude,
      }),
    );

    final dados = jsonDecode(resposta.body);

    if (resposta.statusCode == 200) {
      final lista = dados['colaboradores'] as List;

      return lista
          .map((item) => Map<String, dynamic>.from(item))
          .toList();
    }

    throw Exception(
      dados['mensagem'] ?? 'Não foi possível buscar profissionais próximos.',
    );
  }
}
