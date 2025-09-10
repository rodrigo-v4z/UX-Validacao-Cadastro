import { useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    cpf: "",
    telefone: "",
    cep: "",
    endereco: "",
    senha: "",
    confirmarSenha: "",
  });

  // Armazena erros individuais para cada campo
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Erro geral e sucesso para submit
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  // Funções de validação por campo
  function validarEmail(email: string): string {
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,10}$/;
    if (!email) return "O campo E-mail é obrigatório.";
    if (!regex.test(email)) return "E-mail inválido. Use o formato nome@dominio.ext";
    return "";
  }

  function validarCPF(cpf: string): string {
    const cleanCPF = cpf.replace(/\D/g, "");
    if (!cpf) return "O campo CPF é obrigatório.";
    if (cleanCPF.length !== 11) return "CPF deve ter 11 dígitos.";
    if (/^(\d)\1+$/.test(cleanCPF)) return "CPF inválido.";

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += parseInt(cleanCPF.charAt(i)) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cleanCPF.charAt(9))) return "CPF inválido.";

    soma = 0;
    for (let i = 0; i < 10; i++) soma += parseInt(cleanCPF.charAt(i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cleanCPF.charAt(10))) return "CPF inválido.";

    return "";
  }

  function validarTelefone(tel: string): string {
    if (!tel) return "O campo Telefone é obrigatório.";
    if (!/^\(\d{2}\) \d{5}-\d{4}$/.test(tel))
      return "Telefone inválido. Use o formato (99) 99999-9999.";
    return "";
  }

  function validarCEP(cep: string): string {
    if (!cep) return "O campo CEP é obrigatório.";
    if (!/^\d{2}\.\d{3}-\d{3}$/.test(cep)) return "CEP inválido. Use o formato 99.999-999.";
    return "";
  }

  function validarSenha(senha: string): string {
    if (!senha) return "O campo Senha é obrigatório.";
    if (senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
    return "";
  }

  // Função para validar campos obrigatórios simples
  function validarCampoObrigatorio(nomeCampo: string, valor: string): string {
    if (!valor || valor.trim() === "") return `O campo ${nomeCampo} é obrigatório.`;
    return "";
  }

  // Manipulador de mudança dos inputs com máscara e validação instantânea
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    let newValue = value;

    // Máscaras
    if (name === "cpf") {
      newValue = value
        .replace(/\D/g, "")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
        .slice(0, 14);
    } else if (name === "telefone") {
      newValue = value
        .replace(/\D/g, "")
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2")
        .slice(0, 15);
    } else if (name === "cep") {
      newValue = value
        .replace(/\D/g, "")
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,3})$/, "$1-$2")
        .slice(0, 10);
    }

    setFormData({
      ...formData,
      [name]: newValue,
    });

    // Validar campo alterado e atualizar erros
    let errorMessage = "";
    switch (name) {
      case "email":
        errorMessage = validarEmail(newValue);
        break;
      case "cpf":
        errorMessage = validarCPF(newValue);
        break;
      case "telefone":
        errorMessage = validarTelefone(newValue);
        break;
      case "cep":
        errorMessage = validarCEP(newValue);
        break;
      case "senha":
        errorMessage = validarSenha(newValue);
        break;
      case "confirmarSenha":
        // Só valida senha mínima aqui, confirmação no submit
        errorMessage = validarSenha(newValue);
        break;
      default:
        errorMessage = validarCampoObrigatorio(name, newValue);
    }

    setErrors({
      ...errors,
      [name]: errorMessage,
    });

    setErro(null);
    setSucesso(null);
  }

  // Validação final no submit, checando todos os campos
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const {
      nome,
      email,
      cpf,
      telefone,
      cep,
      endereco,
      senha,
      confirmarSenha,
    } = formData;

    // Validar todos os campos
    const newErrors: { [key: string]: string } = {
      nome: validarCampoObrigatorio("Nome", nome),
      email: validarEmail(email),
      cpf: validarCPF(cpf),
      telefone: validarTelefone(telefone),
      cep: validarCEP(cep),
      endereco: validarCampoObrigatorio("Endereço", endereco),
      senha: validarSenha(senha),
      confirmarSenha: validarSenha(confirmarSenha),
    };

    // Validar se senhas coincidem
    if (!newErrors.senha && !newErrors.confirmarSenha && senha !== confirmarSenha) {
      newErrors.confirmarSenha = "As senhas não coincidem.";
    }

    setErrors(newErrors);

    // Se tiver algum erro, não enviar
    const hasError = Object.values(newErrors).some((msg) => msg !== "");
    if (hasError) {
      setErro("Por favor, corrija os erros antes de enviar.");
      setSucesso(null);
      return;
    }

    console.log("Dados enviados:", formData);
    setSucesso("Cadastro realizado com sucesso!");
    setErro(null);

    // Resetar formulário e erros
    setFormData({
      nome: "",
      email: "",
      cpf: "",
      telefone: "",
      cep: "",
      endereco: "",
      senha: "",
      confirmarSenha: "",
    });
    setErrors({});
  }

  return (
    <div className="container">
      <h1>Cadastro</h1>
      <form onSubmit={handleSubmit} className="form" noValidate>
        <label>
          Nome:
          <input
            type="text"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="Digite seu nome"
          />
          {errors.nome && <p className="erro">{errors.nome}</p>}
        </label>

        <label>
          E-mail:
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="nome@dominio.ext"
          />
          {errors.email && <p className="erro">{errors.email}</p>}
        </label>

        <label>
          CPF:
          <input
            type="text"
            name="cpf"
            value={formData.cpf}
            onChange={handleChange}
            placeholder="999.999.999-99"
            maxLength={14}
          />
          {errors.cpf && <p className="erro">{errors.cpf}</p>}
        </label>

        <label>
          Telefone Celular:
          <input
            type="text"
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            placeholder="(99) 99999-9999"
            maxLength={15}
          />
          {errors.telefone && <p className="erro">{errors.telefone}</p>}
        </label>

        <label>
          CEP:
          <input
            type="text"
            name="cep"
            value={formData.cep}
            onChange={handleChange}
            placeholder="99.999-999"
            maxLength={10}
          />
          {errors.cep && <p className="erro">{errors.cep}</p>}
        </label>

        <label>
          Endereço:
          <input
            type="text"
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            placeholder="Digite seu endereço"
          />
          {errors.endereco && <p className="erro">{errors.endereco}</p>}
        </label>

        <label>
          Senha:
          <input
            type="password"
            name="senha"
            value={formData.senha}
            onChange={handleChange}
            placeholder="No mínimo 8 caracteres"
          />
          {errors.senha && <p className="erro">{errors.senha}</p>}
        </label>

        <label>
          Confirmar Senha:
          <input
            type="password"
            name="confirmarSenha"
            value={formData.confirmarSenha}
            onChange={handleChange}
            placeholder="Confirme sua senha"
          />
          {errors.confirmarSenha && <p className="erro">{errors.confirmarSenha}</p>}
        </label>

        {erro && <p className="erro">{erro}</p>}
        {sucesso && <p className="sucesso">{sucesso}</p>}

        <button type="submit">Cadastrar</button>
      </form>
    </div>
  );
}

export default App;
