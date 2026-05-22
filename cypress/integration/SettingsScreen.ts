describe('ProfileScreen', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.contains('Profile').click()
    cy.contains('Profile')
  })

  it('shows account section', () => {
    cy.contains('Account')
  })

  it('navigates to About', () => {
    cy.contains('About Hey Linda').click()
    cy.contains('About')
  })
})
