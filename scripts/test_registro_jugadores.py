import unittest
from datetime import date
from registro_jugadores import importar, vigentes, aplicar

class Registro(unittest.TestCase):
    def setUp(self):
        self.j = dict(name='Jugador',fid=123,num='7',position='attackers',nationality='ARG')
        self.f = importar({}, {'a':[self.j,dict(self.j,name='Alias')]})
        self.k = next(iter(self.f))
        self.e = dict(id='1',jugador=self.k,desde='2026-01-01',tipo='prestamo',
                      titular='a',actual='b',estado='confirmado',fuente='https://example.org')
    def test_regreso(self):
        vuelta = dict(self.e,id='2',tipo='regreso',actual='a',desde='2027-01-01')
        hist = [vuelta,self.e]
        antes = vigentes(self.f,hist,date(2026,12,31))
        self.assertEqual(aplicar('a',[self.j],self.f,antes),[])
        self.assertEqual(aplicar('b',[],self.f,antes)[0]['fid'],123)
        despues = vigentes(self.f,hist,date(2027,1,1))
        self.assertEqual(aplicar('b',[self.j],self.f,despues),[])
        self.assertEqual(aplicar('a',[],self.f,despues)[0]['fid'],123)
        self.assertEqual(self.k,next(iter(despues)))
    def test_identidad(self):
        importar(self.f,{'b':[dict(self.j,fid=456),self.j]})
        self.assertEqual(len(self.f),2)
        self.assertEqual(self.f[self.k]['alias'],['Alias'])
        self.assertEqual(aplicar('a',[self.j,self.j],self.f,{}),[self.j])
    def test_no_confirmado(self):
        for estado in ['pendiente','descartado']:
            self.assertFalse(vigentes(self.f,[dict(self.e,estado=estado)]))
        with self.assertRaises(ValueError):
            vigentes(self.f,[dict(self.e,fuente='')])
    def test_venta(self):
        venta=dict(self.e,tipo='transferencia',titular='b')
        actual=vigentes(self.f,[venta],date(2026,2,1))
        self.assertEqual(actual[self.k]['titular'],'b')
        self.assertEqual(aplicar('a',[self.j],self.f,actual),[])

if __name__=='__main__':
    unittest.main()
