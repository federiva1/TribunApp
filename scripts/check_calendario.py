"""Pruebas locales del calendario con partidos ficticios. No se conecta a la base."""
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import calendario_votos as votos


class Calendario(unittest.TestCase):
    def setUp(self):
        carpeta = TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        base = Path(carpeta.name)
        (base / 'planteles').mkdir()
        for club in ('local', 'visita'):
            (base / f'planteles/{club}.json').touch()
        self.estado = dict(short='NS', utcTime='2026-01-02T01:30:00+00:00')
        self.cruce = dict(api_id='91', home={'slug': 'local'}, away={'slug': 'visita'},
                          status=self.estado)
        self.ficha = dict(partido=dict(api_id=91, local='local', visitante='visita'),
                          jugadores={'local': [
                              dict(id='dt', tipo='dt'), dict(id=15, tipo='titular'),
                              dict(id=16, tipo='suplente', min=0), dict(id=17, tipo='suplente', min=1)
                          ]})
        self.archivos = {
            'fixtures/liga.json': [self.cruce], 'fixtures/copas.json': {},
            'partidos/index.json': [dict(id='juego')], 'partidos/juego.json': self.ficha,
            'puntajes_abiertos.json': {},
            'planteles/local.json': [dict(fid=9), dict(fid=0)], 'planteles/visita.json': [dict(fid=10)]
        }
        def cargar(ruta):
            clave = ruta.relative_to(base).as_posix() if isinstance(ruta, Path) else ruta
            return self.archivos[clave]
        datos = patch.multiple(votos, DATA=base, cargar=cargar)
        datos.start()
        self.addCleanup(datos.stop)

    def test_dia_argentino_y_ventana_configurable(self):
        with patch.object(votos, 'duracion', return_value=timedelta(hours=31)):
            local, visita = votos.calendario()
        self.assertEqual(local['fecha'], '2026-01-01')
        self.assertEqual(local['plantel'], ['9'])
        self.assertEqual(visita['plantel'], ['10'])
        self.assertEqual(local['participantes'], [])
        self.assertFalse(local['terminado'])
        self.assertEqual(datetime.fromisoformat(local['cierre']) - datetime.fromisoformat(local['inicio']),
                         timedelta(hours=31))

    def test_copa_en_vivo_y_finalizado(self):
        self.estado['short'] = '1H'
        self.archivos['fixtures/copas.json'] = {'copa': {'partidos': [
            dict(short='FT', utcTime='2026-01-05T20:00:00+00:00', api_id='92',
                 home={'slug': None}, away={'slug': 'visita'})]}}
        copa, = votos.calendario()
        self.assertEqual((copa['club'], copa['partido']), ('visita', '92'))
        self.assertTrue(copa['terminado'])
        self.assertEqual(copa['participantes'], [])  # La ficha aún no se cargó.

    def test_final_con_suplente_y_extension(self):
        extra = '2026-01-07T00:00:00-03:00'
        self.archivos['puntajes_abiertos.json']['juego'] = extra
        for estado in ('FT', 'AET', 'PEN'):
            with self.subTest(estado=estado):
                self.estado['short'] = estado
                local, visita = votos.calendario()
                self.assertTrue(local['terminado'])
                self.assertEqual(local['plantel'], [])
                self.assertEqual(local['participantes'], ['15', '17', 'dt'])
                self.assertEqual(local['cierre'], extra)
                self.assertEqual(visita['participantes'], [])

    def test_playoff_manual(self):
        self.cruce.update(api_id='', manual=True)
        local, visita = votos.calendario()
        self.assertTrue(local['partido'])
        self.assertEqual(local['partido'], visita['partido'])
        self.estado['short'] = 'FT'
        with self.assertRaisesRegex(ValueError, 'sin identificador'):
            votos.calendario()

    def test_rechaza_horas_ambiguas(self):
        self.archivos['puntajes_abiertos.json']['juego'] = '2026-01-07T00:00:00'
        with self.assertRaisesRegex(ValueError, 'zona horaria'):
            votos.calendario()
        self.archivos['puntajes_abiertos.json'].clear()
        for hora in ('2026-01-02T00:00:00', ''):
            self.estado['utcTime'] = hora
            with self.assertRaisesRegex(ValueError, 'hora'):
                votos.calendario()

    def test_rechaza_fichas_cruzadas_o_duplicadas(self):
        self.ficha['partido']['local'] = 'otro'
        with self.assertRaisesRegex(ValueError, 'no coincide'):
            votos.calendario()
        self.archivos['partidos/index.json'].append(dict(id='juego'))
        with self.assertRaisesRegex(ValueError, 'Dos fichas'):
            votos.calendario()

    def test_rechaza_fixture_incompleto_o_ambiguo(self):
        liga = self.archivos['fixtures/liga.json']
        liga.append(dict(self.cruce, api_id='93'))
        with self.assertRaisesRegex(ValueError, 'Dos partidos'):
            votos.calendario()
        liga.pop()
        self.archivos['planteles/visita.json'].clear()
        with self.assertRaisesRegex(ValueError, 'Falta un plantel'):
            votos.calendario()
        liga.clear()
        with self.assertRaisesRegex(ValueError, 'vacío'):
            votos.calendario()


if __name__ == '__main__':
    unittest.main()
