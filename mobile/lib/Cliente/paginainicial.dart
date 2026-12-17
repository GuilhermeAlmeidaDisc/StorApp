
import 'package:flutter/material.dart';
import 'package:mobile/core/cores.dart';

class InicioCliente extends StatelessWidget {
  const InicioCliente({super.key});

  final categorias = const [
    ('Reformas', Icons.handyman_rounded, true),
    ('Beleza', Icons.auto_awesome_rounded, false),
    ('Limpeza', Icons.cleaning_services_rounded, false),
    ('Aulas', Icons.school_rounded, false),
    ('Tecnologia', Icons.devices_rounded, true),
    ('Jardinagem', Icons.eco_rounded, false),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.fundo,
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Stack(
              clipBehavior: Clip.none,
              children: [
                Container(
                  width: double.infinity,
                  padding: EdgeInsets.fromLTRB(
                    20,
                    MediaQuery.of(context).padding.top + 16,
                    20,
                    46,
                  ),
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [
                        AppColors.azulEscuro,
                        AppColors.azul,
                      ],
                    ),
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(30),
                      bottomRight: Radius.circular(30),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(9),
                            decoration: BoxDecoration(
                              color: AppColors.laranja,
                              borderRadius: BorderRadius.circular(12),
                              boxShadow: [
                                BoxShadow(
                                  color: AppColors.laranja.withValues(alpha: 0.4),
                                  blurRadius: 10,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: const Icon(
                              Icons.bolt_rounded,
                              color: Colors.white,
                              size: 20,
                            ),
                          ),
                          const SizedBox(width: 10),
                          RichText(
                            text: const TextSpan(
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.w800,
                                letterSpacing: -0.3,
                              ),
                              children: [
                                TextSpan(
                                  text: 'Stor',
                                  style: TextStyle(color: Colors.white),
                                ),
                                TextSpan(
                                  text: 'APP',
                                  style: TextStyle(color: AppColors.laranja),
                                ),
                              ],
                            ),
                          ),
                          const Spacer(),
                          Container(
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: IconButton(
                              tooltip: 'Notificações',
                              onPressed: () {
                                Navigator.pushNamed(
                                  context,
                                  '/Cliente/notificacoes',
                                );
                              },
                              icon: const Badge(
                                backgroundColor: AppColors.laranja,
                                smallSize: 8,
                                child: Icon(
                                  Icons.notifications_rounded,
                                  color: Colors.white,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 22),
                      const Text(
                        'Olá! O que você\nprecisa resolver hoje?',
                        style: TextStyle(
                          fontSize: 26,
                          height: 1.15,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Profissionais prontos perto de você',
                        style: TextStyle(
                          fontSize: 14,
                          color: Colors.white.withValues(alpha: 0.78),
                        ),
                      ),
                    ],
                  ),
                ),

                // BARRA DE PESQUISA
                Positioned(
                  left: 20,
                  right: 20,
                  bottom: -26,
                  child: Material(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(18),
                    elevation: 6,
                    shadowColor: AppColors.azulEscuro.withValues(alpha: 0.16),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(18),
                      onTap: () {
                        Navigator.pushNamed(
                          context,
                          '/Cliente/Pesquisa',
                        );
                      },
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 13,
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.search_rounded,
                              color: AppColors.azulEscuro,
                              size: 24,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                'Buscar serviços ou profissionais...',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w500,
                                  color: AppColors.azulEscuro.withValues(alpha: 0.55),
                                ),
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 7,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.laranja,
                                borderRadius: BorderRadius.circular(11),
                              ),
                              child: const Icon(
                                Icons.tune_rounded,
                                color: Colors.white,
                                size: 18,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),

          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 44, 20, 28),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                // BANNER DE ORÇAMENTO
                InkWell(
                  borderRadius: BorderRadius.circular(22),
                  onTap: () {
                    Navigator.pushNamed(
                      context,
                      '/Cliente/solicitacaoservico',
                    );
                  },
                  child: Container(
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          AppColors.laranja,
                          AppColors.laranja.withValues(alpha: 0.85),
                        ],
                      ),
                      borderRadius: BorderRadius.circular(22),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.laranja.withValues(alpha: 0.28),
                          blurRadius: 16,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.azulEscuro,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: const Text(
                                  'RÁPIDO E SEGURO',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: 0.8,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 8),
                              const Text(
                                'Peça um orçamento\nem menos de 2 min',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 17,
                                  height: 1.2,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          width: 52,
                          height: 52,
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.22),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(
                            Icons.rocket_launch_rounded,
                            color: Colors.white,
                            size: 28,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                const SizedBox(height: 26),

                // CATEGORIAS
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Categorias',
                      style: TextStyle(
                        fontSize: 19,
                        fontWeight: FontWeight.w800,
                        color: AppColors.azulEscuro,
                      ),
                    ),
                    TextButton(
                      onPressed: () {
                        Navigator.pushNamed(
                          context,
                          '/Cliente/Pesquisa',
                        );
                      },
                      child: const Text(
                        'Explorar',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: AppColors.azul,
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 14),

                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: categorias.length,
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 3,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 0.92,
                  ),
                  itemBuilder: (context, index) {
                    final (nome, icone, emAlta) = categorias[index];

                    return Material(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: () {
                          Navigator.pushNamed(
                            context,
                            '/Cliente/Pesquisa',
                            arguments: {
                              'categoria': nome,
                            },
                          );
                        },
                        child: Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: emAlta
                                  ? AppColors.laranja.withValues(alpha: 0.35)
                                  : AppColors.azul.withValues(alpha: 0.12),
                            ),
                          ),
                          child: Stack(
                            children: [
                              if (emAlta)
                                Positioned(
                                  top: 0,
                                  right: 0,
                                  child: Container(
                                    width: 8,
                                    height: 8,
                                    decoration: const BoxDecoration(
                                      color: AppColors.laranja,
                                      shape: BoxShape.circle,
                                    ),
                                  ),
                                ),
                              Center(
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      width: 48,
                                      height: 48,
                                      decoration: BoxDecoration(
                                        gradient: LinearGradient(
                                          begin: Alignment.topLeft,
                                          end: Alignment.bottomRight,
                                          colors: emAlta
                                              ? [
                                                  AppColors.laranja,
                                                  AppColors.laranja.withValues(alpha: 0.78),
                                                ]
                                              : [
                                                  AppColors.azul.withValues(alpha: 0.16),
                                                  AppColors.azulEscuro.withValues(alpha: 0.08),
                                                ],
                                        ),
                                        borderRadius: BorderRadius.circular(15),
                                      ),
                                      child: Icon(
                                        icone,
                                        color: emAlta
                                            ? Colors.white
                                            : AppColors.azulEscuro,
                                        size: 24,
                                      ),
                                    ),
                                    const SizedBox(height: 9),
                                    Text(
                                      nome,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.azulEscuro,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),

                const SizedBox(height: 28),

                // PROFISSIONAIS EM DESTAQUE
                const Text(
                  'Profissionais em destaque',
                  style: TextStyle(
                    fontSize: 19,
                    fontWeight: FontWeight.w800,
                    color: AppColors.azulEscuro,
                  ),
                ),

                const SizedBox(height: 12),

                _profissional(
                  context,
                  'Carlos Oliveira',
                  'Eletricista',
                  '4.9',
                  '128',
                  '/Cliente/perfilprofissional',
                ),

                _profissional(
                  context,
                  'Mariana Souza',
                  'Designer de unhas',
                  '4.8',
                  '94',
                  '/Cliente/perfilprofissionalMariana',
                ),

                _profissional(
                  context,
                  'João Pedro',
                  'Encanador',
                  '4.7',
                  '76',
                  '/Cliente/perfilprofissionalJP',
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _profissional(
    BuildContext context,
    String nome,
    String servico,
    String nota,
    String avaliacoes,
    String rota,
  ) {
    final iniciais = nome
        .split(' ')
        .take(2)
        .map((parte) => parte[0])
        .join();

    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: () {
        Navigator.pushNamed(
          context,
          rota,
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: AppColors.azulEscuro.withValues(alpha: 0.05),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 52,
              height: 52,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    AppColors.azulEscuro,
                    AppColors.azul,
                  ],
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              alignment: Alignment.center,
              child: Text(
                iniciais,
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.w800,
                  fontSize: 16,
                ),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          nome,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 15,
                            color: AppColors.azulEscuro,
                          ),
                        ),
                      ),
                      const SizedBox(width: 4),
                      const Icon(
                        Icons.verified_rounded,
                        color: AppColors.azul,
                        size: 16,
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    servico,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: AppColors.azulEscuro.withValues(alpha: 0.65),
                    ),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      const Icon(
                        Icons.star_rounded,
                        color: AppColors.laranja,
                        size: 16,
                      ),
                      const SizedBox(width: 3),
                      Text(
                        nota,
                        style: const TextStyle(
                          fontWeight: FontWeight.w800,
                          fontSize: 12,
                          color: AppColors.azulEscuro,
                        ),
                      ),
                      Text(
                        ' ($avaliacoes serviços)',
                        style: TextStyle(
                          fontSize: 12,
                          color: AppColors.azulEscuro.withValues(alpha: 0.55),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: AppColors.fundo,
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Icon(
                Icons.arrow_forward_ios_rounded,
                size: 15,
                color: AppColors.azulEscuro,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
