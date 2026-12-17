
import 'package:flutter/material.dart';
import 'package:mobile/core/cores.dart';

import 'Cliente/splash.dart';
import 'Cliente/onboarding.dart';
import 'Cliente/login.dart';
import 'Cliente/cadastro.dart';
import 'Cliente/recuperarsenha.dart';
import 'Cliente/redefinirsenha.dart';
import 'Cliente/paginainicial.dart';
import 'Cliente/pesquisa.dart';
import 'Cliente/filtros.dart';
import 'Cliente/mapa.dart';
import 'Cliente/chat.dart';
import 'Cliente/perfilprofissionalJP.dart';
import 'Cliente/perfilprofissionalMariana.dart';
import 'package:mobile/Cliente/cadastroendereco.dart';
import 'package:mobile/Cliente/enderecos.dart';
import 'package:mobile/Cliente/favoritos.dart';
import 'package:mobile/Cliente/meuspedidos.dart';
import 'package:mobile/Cliente/pagamento.dart';
import 'package:mobile/Cliente/perfilprofissional.dart';
import 'package:mobile/Cliente/resultadopagamento.dart';
import 'package:mobile/cliente/detalhes.dart';
import 'package:mobile/cliente/resumopedido.dart';
import 'package:mobile/cliente/solicitacaoservico.dart';
import 'package:mobile/Cliente/notificacoes.dart';
import 'package:mobile/cliente/detalhespedido.dart';
import 'Profissional/splashprofissional.dart';
import 'Profissional/onboarding.dart';
import 'Profissional/loginProfissional.dart';
import 'Profissional/cadastroProfissional.dart';
import 'Profissional/recuperarsenhaPro.dart';
import 'Profissional/redefinirsenhaPro.dart';
import 'Profissional/painelInicial.dart';
import 'Profissional/agenda.dart';
import 'Profissional/solicitacoesrecebidas.dart';
import 'Profissional/detalhessolicitacao.dart';
import 'Profissional/disponibilidade.dart';
import 'Profissional/meuservicos.dart';
import 'Profissional/cadastroservico.dart';
import 'Profissional/perfilprofissional.dart';
import 'Profissional/editarprofissional.dart';
import 'Profissional/gerenciarendereco.dart';
import 'Profissional/chat.dart';
import 'Profissional/minhasavaliacoes.dart';
import 'Profissional/historicofinanceiro.dart';
import 'Profissional/conectarmercadopago.dart';
import 'Profissional/contamercadopago.dart';
import 'Profissional/notificacoes.dart';
import 'Profissional/configuracoes.dart';
import 'Profissional/painelfinanceiro.dart';

void main() {
  runApp(const StorApp());
}

class StorApp extends StatelessWidget {
  const StorApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'StorAPP',

      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.azul,
        ),
      ),

      initialRoute: '/',

      routes: {
        '/': (context) => const EscolhaTipoUsuario(),

        // CLIENTE
        '/Cliente/splash': (context) => const SplashCliente(),
        '/Cliente/onboarding': (context) => const OnboardingCliente(),
        '/Cliente/login': (context) => const LoginCliente(),
        '/Cliente/cadastro': (context) => const CadastroCliente(),
        '/Cliente/recuperar-senha': (context) => const RecuperarSenhaCliente(),
        '/Cliente/redefinir-senha': (context) => const RedefinirSenhaCliente(),
        '/Cliente/paginainicial': (context) => const InicioCliente(),
        '/Cliente/Pesquisa': (context) => const PesquisaCliente(),
        '/Cliente/filtros': (context) => const FiltrosCliente(),
        '/Cliente/mapa': (context) => const MapaCliente(),
        '/Cliente/perfilprofissional': (context) => const PerfilProfissionalCliente(),
        '/Cliente/detalhes': (context) => const DetalhesServicoCliente(),
        '/Cliente/detalhespedido': (context) => const DetalhesPedidoCliente(),
        '/Cliente/favoritos': (context) => const FavoritosCliente(),
        '/Cliente/enderecos': (context) => const EnderecosCliente(),
        '/Cliente/notificacoes': (context) => const NotificacoesCliente(),
        '/Cliente/cadastroendereco': (context) => const CadastroEnderecoCliente(),
        '/Cliente/solicitacaoservico': (context) => const SolicitacaoServicoCliente(),
        '/Cliente/resumopedido': (context) => const ResumoPedidoCliente(),
        '/Cliente/pagamento': (context) => const PagamentoCliente(),
        '/Cliente/resultadopagamento': (context) => const ResultadoPagamentoCliente(),
        '/Cliente/meuspedidos': (context) => const MeusPedidosCliente(),
        '/Cliente/perfilprofissionalMariana': (context) => PerfilProfissionalMariana(),
        '/Cliente/perfilprofissionalJP': (context) => PerfilProfissionalJP(),
       '/Cliente/chat': (context) => const ChatCliente(),
        // PROFISSIONAL
        '/Profissional/splashprofissional': (context) => SplashProfissional(),
        '/Profissional/onboarding': (context) => OnboardingProfissional(),
        '/Profissional/loginProfissional': (context) => LoginProfissional(),
        '/Profissional/cadastroProfissional': (context) => CadastroProfissional(),
        '/Profissional/recuperarsenhaPro': (context) => RecuperarSenhaProfissional(),
        '/Profissional/redefinirsenhaPro': (context) => RedefinirSenhaProfissional(),
        '/Profissional/painelinicial': (context) => PainelInicialProfissional(),
        '/Profissional/agenda': (context) => AgendaProfissional(),
        '/Profissional/solicitacoesrecebidas': (context) => SolicitacoesRecebidasProfissional(),
        '/Profissional/detalhessolicitacao': (context) => DetalhesSolicitacaoProfissional(),
        '/Profissional/disponibilidade': (context) => DisponibilidadeProfissional(),
        '/Profissional/meuservicos': (context) => MeusServicosProfissional(),
        '/Profissional/cadastroservico': (context) => CadastroServicoProfissional(),
        '/Profissional/perfilprofissional': (context) => MeuPerfilProfissional(),
        '/Profissional/editarprofissional': (context) => EditarPerfilProfissional(),
        '/Profissional/gerenciarendereco': (context) => GerenciarEnderecoProfissional(),
        '/Profissional/chat': (context) => ChatProfissional(),
        '/Profissional/minhasavaliacoes': (context) => MinhasAvaliacoesProfissional(),
        '/Profissional/painelfinanceiro': (context) => PainelFinanceiroProfissional(),
        '/Profissional/historicofinanceiro': (context) => HistoricoFinanceiroProfissional(),
        '/Profissional/conectarmercadopago': (context) => ConectarMercadoPago(),
        '/Profissional/contamercadopago': (context) => ContaMercadoPagoProfissional(),
        '/Profissional/notificacoes': (context) => NotificacoesProfissional(),
        '/Profissional/configuracoes': (context) => ConfiguracoesContaProfissional(),
      },
    );
  }
}

class EscolhaTipoUsuario extends StatelessWidget {
  const EscolhaTipoUsuario({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(25),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [
                        AppColors.azulEscuro,
                        AppColors.azul,
                      ],
                    ),
                    borderRadius: BorderRadius.circular(25),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.azulEscuro.withValues(alpha: 0.20),
                        blurRadius: 18,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: const Icon(
                    Icons.bolt_rounded,
                    size: 65,
                    color: AppColors.laranja,
                  ),
                ),

                const SizedBox(height: 25),

                RichText(
                  text: const TextSpan(
                    style: TextStyle(
                      fontSize: 36,
                      fontWeight: FontWeight.w800,
                      letterSpacing: -0.5,
                    ),
                    children: [
                      TextSpan(
                        text: 'Stor',
                        style: TextStyle(color: AppColors.azulEscuro),
                      ),
                      TextSpan(
                        text: 'APP',
                        style: TextStyle(color: AppColors.laranja),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 12),

                const Text(
                  'Encontre serviços ou ofereça seu trabalho.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 15,
                    height: 1.5,
                    color: AppColors.textoSuave,
                  ),
                ),

                const SizedBox(height: 45),

                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(24),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.azulEscuro.withValues(alpha: 0.06),
                        blurRadius: 16,
                        offset: const Offset(0, 5),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Como deseja continuar?',
                        style: TextStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w800,
                          color: AppColors.azulEscuro,
                        ),
                      ),

                      const SizedBox(height: 8),

                      Text(
                        'Escolha como você quer utilizar o StorAPP.',
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.azulEscuro.withValues(alpha: 0.60),
                        ),
                      ),

                      const SizedBox(height: 24),

                      SizedBox(
                        width: double.infinity,
                        height: 58,
                        child: ElevatedButton.icon(
                          onPressed: () {
                            Navigator.pushNamed(context, '/Cliente/splash');
                          },
                          icon: const Icon(Icons.person_rounded),
                          label: const Text(
                            'Entrar como Cliente',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.azul,
                            foregroundColor: Colors.white,
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(15),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 25),

                Text(
                  'Serviços mais perto de você.',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.azulEscuro.withValues(alpha: 0.45),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
