// Validar también nombres precargados desde la búsqueda.
window.nombreRefuerzo = function (campo, opcional = false, capitalizar = false) {
  let valor = campo.value.normalize('NFC').trim().replace(/ +/g, ' ');
  if (capitalizar) valor = valor.replace(/(^| )(\p{Ll})/gu, (_, espacio, c) => espacio + c.toUpperCase());
  const valido = (opcional && !valor) || (valor.length <= campo.maxLength &&
    /\p{L}/u.test(valor) && /^[\p{L}\p{M}0-9 .\u2019'-]+$/u.test(valor));
  campo.setCustomValidity(valido ? '' : 'Usá un nombre de hasta ' + campo.maxLength + ' caracteres con letras, números, espacios, puntos, apóstrofes o guiones.');
  if (!valido) {
    campo.addEventListener('input', () => campo.setCustomValidity(''), { once: true });
    campo.reportValidity();
    return null;
  }
  return valor;
};
