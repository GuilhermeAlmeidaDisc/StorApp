
function autorizarTipo(tiposPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({
                mensagem: 'Usuário não autenticado.'
            });
        }

        if (!Array.isArray(tiposPermitidos) || tiposPermitidos.length === 0) {
            console.error('Tipos de acesso não configurados corretamente.');

            return res.status(500).json({
                mensagem: 'Erro interno de autorização.'
            });
        }

        if (!tiposPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({
                mensagem: 'Você não tem permissão para acessar este recurso.'
            });
        }

        return next();
    };
}

module.exports = {
    autorizarTipo
};
