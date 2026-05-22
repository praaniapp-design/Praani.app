describe('ProgressScreen', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.contains('Progress').click()
    cy.contains('Progress')
  })

  it('shows streak card', () => {
    cy.contains('Current Streak')
  })
})
